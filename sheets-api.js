// ============================================
// GOOGLE SHEETS API INTEGRATION
// ============================================

/**
 * Clase para manejar la integración con Google Sheets API
 * Permite sincronizar datos con una hoja de cálculo de Google
 */
class GoogleSheetsAPI {
    constructor() {
        // Configuración de la API (configurada por el usuario)
        this.API_KEY = 'AIzaSyDwEQnIycuX5FQSGeRX7Peckv4SGAj21X8'; // API Key de Google Cloud
        this.SPREADSHEET_ID = '1bn4P2dBHPsRd5kg_x_NZTwEvT2RZQBa2W6lYHe5HOXg'; // ID de la hoja de cálculo
        this.RANGE_NAMES = {
            transactions: 'Transacciones',
            budgets: 'Presupuestos', 
            recurring: 'GastosRecurrentes',
            tasks: 'TareasMensuales'
        };
        
        // Estado de sincronización
        this.isOnline = false;
        this.lastSync = null;
        this.syncInProgress = false;
        
        // Cache local para fallback
        this.localCache = {
            transactions: [],
            budgets: [],
            recurring: [],
            tasks: []
        };
    }

    /**
     * Inicializa la conexión con Google Sheets
     */
    async initialize() {
        try {
            // Verificar si hay configuración
            if (!this.API_KEY || !this.SPREADSHEET_ID) {
                console.log('Google Sheets no configurado, usando localStorage');
                return false;
            }

            // Probar conexión
            const testResult = await this.testConnection();
            if (testResult) {
                this.isOnline = true;
                console.log('Google Sheets API conectado exitosamente');
                return true;
            }
        } catch (error) {
            console.error('Error al conectar con Google Sheets:', error);
            this.isOnline = false;
        }
        return false;
    }

    /**
     * Prueba la conexión con la API
     */
    async testConnection() {
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.SPREADSHEET_ID}?key=${this.API_KEY}`;
        
        try {
            const response = await fetch(url);
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    /**
     * Configura las credenciales de la API
     */
    configure(apiKey, spreadsheetId) {
        this.API_KEY = apiKey;
        this.SPREADSHEET_ID = spreadsheetId;
        
        // Guardar en localStorage para persistencia
        localStorage.setItem('sheetsApiKey', apiKey);
        localStorage.setItem('sheetsSpreadsheetId', spreadsheetId);
        
        // Intentar inicializar
        return this.initialize();
    }

    /**
     * Carga configuración guardada
     */
    loadConfiguration() {
        const apiKey = localStorage.getItem('sheetsApiKey');
        const spreadsheetId = localStorage.getItem('sheetsSpreadsheetId');
        
        if (apiKey && spreadsheetId) {
            this.API_KEY = apiKey;
            this.SPREADSHEET_ID = spreadsheetId;
            return this.initialize();
        }
        return false;
    }

    /**
     * Obtiene todos los datos de una hoja específica
     */
    async getSheetData(rangeName) {
        if (!this.isOnline) return null;

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.SPREADSHEET_ID}/values/${rangeName}?key=${this.API_KEY}`;
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Error en la respuesta de la API');
            
            const data = await response.json();
            return data.values || [];
        } catch (error) {
            console.error(`Error al obtener datos de ${rangeName}:`, error);
            return null;
        }
    }

    /**
     * Escribe datos en una hoja específica
     */
    async setSheetData(rangeName, values) {
        if (!this.isOnline) return false;

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.SPREADSHEET_ID}/values/${rangeName}:append?valueInputOption=USER_ENTERED&key=${this.API_KEY}`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    values: values
                })
            });
            
            return response.ok;
        } catch (error) {
            console.error(`Error al escribir datos en ${rangeName}:`, error);
            return false;
        }
    }

    /**
     * Limpia una hoja específica
     */
    async clearSheet(rangeName) {
        if (!this.isOnline) return false;

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.SPREADSHEET_ID}/values/${rangeName}:clear?key=${this.API_KEY}`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({})
            });
            
            return response.ok;
        } catch (error) {
            console.error(`Error al limpiar ${rangeName}:`, error);
            return false;
        }
    }

    /**
     * Carga todas las transacciones desde Google Sheets
     */
    async loadTransactions() {
        const values = await this.getSheetData(this.RANGE_NAMES.transactions);
        if (!values) return [];

        const transactions = [];
        
        // Omitir la primera fila (encabezados)
        for (let i = 1; i < values.length; i++) {
            const row = values[i];
            if (row.length >= 6) {
                transactions.push({
                    id: row[0] || '',
                    type: row[1] || 'expense',
                    description: row[2] || '',
                    amount: parseFloat(row[3]) || 0,
                    date: row[4] || new Date().toISOString().split('T')[0],
                    tags: row[5] ? row[5].split(',').map(t => t.trim()) : [],
                    image: row[6] || null,
                    createdAt: row[7] || new Date().toISOString(),
                    fromTask: row[8] === 'true',
                    taskId: row[9] || null
                });
            }
        }
        
        this.localCache.transactions = transactions;
        return transactions;
    }

    /**
     * Guarda transacciones en Google Sheets
     */
    async saveTransactions(transactions) {
        if (!this.isOnline) return false;

        try {
            // Primero limpiar la hoja
            await this.clearSheet(this.RANGE_NAMES.transactions);
            
            // Preparar encabezados y datos
            const values = [
                ['ID', 'Tipo', 'Descripción', 'Monto', 'Fecha', 'Etiquetas', 'Imagen', 'Creado en', 'Desde Tarea', 'ID Tarea']
            ];
            
            transactions.forEach(transaction => {
                values.push([
                    transaction.id || '',
                    transaction.type || 'expense',
                    transaction.description || '',
                    transaction.amount || 0,
                    transaction.date || '',
                    transaction.tags ? transaction.tags.join(',') : '',
                    transaction.image || '',
                    transaction.createdAt || '',
                    transaction.fromTask ? 'true' : 'false',
                    transaction.taskId || ''
                ]);
            });
            
            const success = await this.setSheetData(this.RANGE_NAMES.transactions, values);
            if (success) {
                this.localCache.transactions = transactions;
            }
            return success;
            
        } catch (error) {
            console.error('Error al guardar transacciones:', error);
            return false;
        }
    }

    /**
     * Carga presupuestos desde Google Sheets
     */
    async loadBudgets() {
        const values = await this.getSheetData(this.RANGE_NAMES.budgets);
        if (!values) return [];

        const budgets = [];
        
        for (let i = 1; i < values.length; i++) {
            const row = values[i];
            if (row.length >= 4) {
                budgets.push({
                    month: row[0] || '',
                    amount: parseFloat(row[1]) || 0,
                    createdAt: row[2] || new Date().toISOString(),
                    updatedAt: row[3] || new Date().toISOString()
                });
            }
        }
        
        this.localCache.budgets = budgets;
        return budgets;
    }

    /**
     * Guarda presupuestos en Google Sheets
     */
    async saveBudgets(budgets) {
        if (!this.isOnline) return false;

        try {
            await this.clearSheet(this.RANGE_NAMES.budgets);
            
            const values = [
                ['Mes', 'Monto', 'Creado en', 'Actualizado en']
            ];
            
            budgets.forEach(budget => {
                values.push([
                    budget.month || '',
                    budget.amount || 0,
                    budget.createdAt || '',
                    budget.updatedAt || ''
                ]);
            });
            
            const success = await this.setSheetData(this.RANGE_NAMES.budgets, values);
            if (success) {
                this.localCache.budgets = budgets;
            }
            return success;
            
        } catch (error) {
            console.error('Error al guardar presupuestos:', error);
            return false;
        }
    }

    /**
     * Carga gastos recurrentes desde Google Sheets
     */
    async loadRecurringExpenses() {
        const values = await this.getSheetData(this.RANGE_NAMES.recurring);
        if (!values) return [];

        const recurring = [];
        
        for (let i = 1; i < values.length; i++) {
            const row = values[i];
            if (row.length >= 7) {
                recurring.push({
                    id: row[0] || '',
                    description: row[1] || '',
                    amount: parseFloat(row[2]) || 0,
                    tags: row[3] ? row[3].split(',').map(t => t.trim()) : [],
                    day: parseInt(row[4]) || 1,
                    startDate: row[5] || new Date().toISOString(),
                    active: row[6] === 'true'
                });
            }
        }
        
        this.localCache.recurring = recurring;
        return recurring;
    }

    /**
     * Guarda gastos recurrentes en Google Sheets
     */
    async saveRecurringExpenses(recurring) {
        if (!this.isOnline) return false;

        try {
            await this.clearSheet(this.RANGE_NAMES.recurring);
            
            const values = [
                ['ID', 'Descripción', 'Monto', 'Etiquetas', 'Día', 'Fecha Inicio', 'Activo']
            ];
            
            recurring.forEach(item => {
                values.push([
                    item.id || '',
                    item.description || '',
                    item.amount || 0,
                    item.tags ? item.tags.join(',') : '',
                    item.day || 1,
                    item.startDate || '',
                    item.active ? 'true' : 'false'
                ]);
            });
            
            const success = await this.setSheetData(this.RANGE_NAMES.recurring, values);
            if (success) {
                this.localCache.recurring = recurring;
            }
            return success;
            
        } catch (error) {
            console.error('Error al guardar gastos recurrentes:', error);
            return false;
        }
    }

    /**
     * Carga tareas mensuales desde Google Sheets
     */
    async loadMonthlyTasks() {
        const values = await this.getSheetData(this.RANGE_NAMES.tasks);
        if (!values) return [];

        const tasks = [];
        
        for (let i = 1; i < values.length; i++) {
            const row = values[i];
            if (row.length >= 8) {
                tasks.push({
                    id: row[0] || '',
                    recurringId: row[1] || '',
                    month: row[2] || '',
                    description: row[3] || '',
                    amount: parseFloat(row[4]) || 0,
                    tags: row[5] ? row[5].split(',').map(t => t.trim()) : [],
                    date: row[6] || '',
                    status: row[7] || 'pending',
                    createdAt: row[8] || new Date().toISOString(),
                    completedAt: row[9] || null
                });
            }
        }
        
        this.localCache.tasks = tasks;
        return tasks;
    }

    /**
     * Guarda tareas mensuales en Google Sheets
     */
    async saveMonthlyTasks(tasks) {
        if (!this.isOnline) return false;

        try {
            await this.clearSheet(this.RANGE_NAMES.tasks);
            
            const values = [
                ['ID', 'ID Recurrente', 'Mes', 'Descripción', 'Monto', 'Etiquetas', 'Fecha', 'Estado', 'Creado en', 'Completado en']
            ];
            
            tasks.forEach(task => {
                values.push([
                    task.id || '',
                    task.recurringId || '',
                    task.month || '',
                    task.description || '',
                    task.amount || 0,
                    task.tags ? task.tags.join(',') : '',
                    task.date || '',
                    task.status || 'pending',
                    task.createdAt || '',
                    task.completedAt || ''
                ]);
            });
            
            const success = await this.setSheetData(this.RANGE_NAMES.tasks, values);
            if (success) {
                this.localCache.tasks = tasks;
            }
            return success;
            
        } catch (error) {
            console.error('Error al guardar tareas mensuales:', error);
            return false;
        }
    }

    /**
     * Sincroniza todos los datos con Google Sheets
     */
    async syncAllData(transactions, budgets, recurring, tasks) {
        if (this.syncInProgress || !this.isOnline) return false;
        
        this.syncInProgress = true;
        
        try {
            const results = await Promise.all([
                this.saveTransactions(transactions),
                this.saveBudgets(budgets),
                this.saveRecurringExpenses(recurring),
                this.saveMonthlyTasks(tasks)
            ]);
            
            const success = results.every(result => result === true);
            
            if (success) {
                this.lastSync = new Date().toISOString();
                localStorage.setItem('sheetsLastSync', this.lastSync);
            }
            
            return success;
            
        } catch (error) {
            console.error('Error en sincronización:', error);
            return false;
        } finally {
            this.syncInProgress = false;
        }
    }

    /**
     * Carga todos los datos desde Google Sheets
     */
    async loadAllData() {
        if (!this.isOnline) return null;
        
        try {
            const [transactions, budgets, recurring, tasks] = await Promise.all([
                this.loadTransactions(),
                this.loadBudgets(),
                this.loadRecurringExpenses(),
                this.loadMonthlyTasks()
            ]);
            
            return {
                transactions,
                budgets,
                recurring,
                tasks
            };
            
        } catch (error) {
            console.error('Error al cargar todos los datos:', error);
            return null;
        }
    }

    /**
     * Verifica el estado de la conexión
     */
    getConnectionStatus() {
        return {
            isOnline: this.isOnline,
            lastSync: this.lastSync,
            syncInProgress: this.syncInProgress,
            configured: !!(this.API_KEY && this.SPREADSHEET_ID)
        };
    }

    /**
     * Obtiene la URL para configurar la hoja de cálculo
     */
    getSetupInstructions() {
        return {
            steps: [
                "1. Ve a Google Cloud Console (console.cloud.google.com)",
                "2. Crea un nuevo proyecto o selecciona uno existente",
                "3. Habilita 'Google Sheets API'",
                "4. Crea credenciales (API Key)",
                "5. Crea una hoja de cálculo en Google Sheets",
                "6. Copia el ID de la hoja (de la URL)",
                "7. Configura la API Key y el Spreadsheet ID en la aplicación"
            ],
            apiConsoleUrl: 'https://console.cloud.google.com/',
            sheetsUrl: 'https://sheets.google.com'
        };
    }
}

// Exportar para uso global
window.GoogleSheetsAPI = GoogleSheetsAPI;
