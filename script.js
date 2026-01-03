// ============================================
// GESTOR DE GASTOS E INGRESOS - ARCHIVO JAVASCRIPT
// ============================================

/**
 * Clase principal para gestionar las finanzas personales
 * Maneja transacciones, etiquetas, facturas y almacenamiento local
 */
class FinanceManager {
    constructor() {
        // Inicialización de variables
        this.transactions = [];
        this.currentTags = [];
        this.currentImageData = null;
        this.editingTransactionId = null;
        
        // Variables para gestión de presupuestos
        this.budgets = [];
        this.recurringExpenses = [];
        this.monthlyTasks = [];
        this.currentBudgetMonth = '';
        
        // Integración con Google Sheets
        this.sheetsAPI = new GoogleSheetsAPI();
        this.useSheets = false;
        
        // Inicializar la aplicación
        this.init();
    }

    /**
     * Método principal de inicialización
     * Carga datos, configura eventos y actualiza la interfaz
     */
    init() {
        console.log('Iniciando Gestor de Finanzas...');
        
        // Inicializar Google Sheets API
        this.initializeSheetsIntegration();
        
        // Cargar datos desde localStorage o Google Sheets
        this.loadFromStorage();
        
        // Configurar fecha actual por defecto
        this.setDefaultDate();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Inicializar componentes de presupuesto
        this.initializeBudgetComponents();
        
        // Actualizar interfaz
        this.updateSummary();
        this.renderTransactions();
        this.updateTagFilter();
        
        // Renderizar tareas iniciales
        this.renderTasks();
        
        console.log('Aplicación inicializada correctamente');
    }

    /**
     * Configura todos los event listeners de la aplicación
     */
    setupEventListeners() {
        // Evento de envío del formulario
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // Evento de reset del formulario
        document.getElementById('transactionForm').addEventListener('reset', () => {
            this.handleFormReset();
        });

        // Evento para agregar etiquetas
        document.getElementById('addTagBtn').addEventListener('click', () => {
            this.addTag();
        });

        // Evento para agregar etiqueta con Enter
        document.getElementById('tags').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTag();
            }
        });

        // Eventos para carga de archivos
        document.getElementById('uploadBtn').addEventListener('click', () => {
            document.getElementById('invoiceFile').click();
        });

        document.getElementById('invoiceFile').addEventListener('change', (e) => {
            this.handleFileUpload(e);
        });

        // Eventos para escaneo con cámara
        document.getElementById('scanBtn').addEventListener('click', () => {
            this.openScanModal();
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeScanModal();
        });

        document.getElementById('cancelScan').addEventListener('click', () => {
            this.closeScanModal();
        });

        document.getElementById('captureBtn').addEventListener('click', () => {
            this.captureImage();
        });

        // Evento para remover imagen
        document.getElementById('removeImage').addEventListener('click', () => {
            this.removeImage();
        });

        // Eventos de filtros
        document.getElementById('filterType').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('filterTag').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('searchInput').addEventListener('input', () => {
            this.renderTransactions();
        });

        // Event listeners para navegación entre vistas
        document.getElementById('transactionsViewBtn').addEventListener('click', () => {
            this.switchView('transactions');
        });

        document.getElementById('budgetViewBtn').addEventListener('click', () => {
            this.switchView('budget');
        });

        // Event listeners para gestión de presupuestos
        document.getElementById('budgetForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleBudgetSubmit();
        });

        document.getElementById('createBudgetBtn').addEventListener('click', () => {
            this.showBudgetForm();
        });

        document.getElementById('budgetMonth').addEventListener('change', () => {
            this.loadBudgetMonth();
        });

        // Event listeners para gastos recurrentes
        document.getElementById('addRecurringBtn').addEventListener('click', () => {
            this.showRecurringForm();
        });

        document.getElementById('cancelRecurringBtn').addEventListener('click', () => {
            this.hideRecurringForm();
        });

        document.getElementById('addRecurringForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRecurringSubmit();
        });

        // Event listener para filtro de tareas
        document.getElementById('taskStatusFilter').addEventListener('change', () => {
            this.renderTasks();
        });

        // Event listeners para formulario de gastos reales
        document.getElementById('actualExpenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleActualExpenseSubmit();
        });

        // Event listeners para configuración de sincronización
        document.getElementById('closeSyncModal').addEventListener('click', () => {
            this.closeSyncConfig();
        });

        document.getElementById('testConnectionBtn').addEventListener('click', () => {
            this.testSheetsConnection();
        });

        document.getElementById('saveConfigBtn').addEventListener('click', () => {
            this.saveSheetsConfig();
        });

        document.getElementById('syncNowBtn').addEventListener('click', () => {
            this.syncWithSheets();
        });

        document.getElementById('exportSheetsBtn').addEventListener('click', () => {
            this.exportToSheets();
        });
    }

    /**
     * Inicializa la integración con Google Sheets
     */
    async initializeSheetsIntegration() {
        try {
            // Cargar configuración guardada
            const configured = await this.sheetsAPI.loadConfiguration();
            
            if (configured) {
                this.useSheets = true;
                this.updateSyncStatus('online', 'Conectado a Google Sheets');
                console.log('Google Sheets API inicializado correctamente');
            } else {
                this.updateSyncStatus('offline', 'Usando almacenamiento local');
                console.log('Usando localStorage (Google Sheets no configurado)');
            }
            
            // Actualizar estado en la interfaz
            this.updateSyncIndicator();
            
        } catch (error) {
            console.error('Error al inicializar Google Sheets:', error);
            this.useSheets = false;
            this.updateSyncStatus('error', 'Error en conexión');
        }
    }

    /**
     * Muestra el modal de configuración de sincronización
     */
    showSyncConfig() {
        const modal = document.getElementById('syncConfigModal');
        modal.style.display = 'flex';
        
        // Cargar valores actuales si existen
        if (this.sheetsAPI.API_KEY) {
            document.getElementById('apiKeyInput').value = this.sheetsAPI.API_KEY;
        }
        if (this.sheetsAPI.SPREADSHEET_ID) {
            document.getElementById('spreadsheetIdInput').value = this.sheetsAPI.SPREADSHEET_ID;
        }
        
        // Actualizar estado actual
        this.updateSyncConfigStatus();
    }

    /**
     * Cierra el modal de configuración de sincronización
     */
    closeSyncConfig() {
        const modal = document.getElementById('syncConfigModal');
        modal.style.display = 'none';
    }

    /**
     * Prueba la conexión con Google Sheets
     */
    async testSheetsConnection() {
        const apiKey = document.getElementById('apiKeyInput').value.trim();
        const spreadsheetId = document.getElementById('spreadsheetIdInput').value.trim();
        
        if (!apiKey || !spreadsheetId) {
            this.showMessage('Por favor ingresa tanto la API Key como el ID del Spreadsheet', 'error');
            return;
        }
        
        // Mostrar estado de prueba
        const testBtn = document.getElementById('testConnectionBtn');
        const originalText = testBtn.innerHTML;
        testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Probando...';
        testBtn.disabled = true;
        
        try {
            // Configurar temporalmente para probar
            const success = await this.sheetsAPI.configure(apiKey, spreadsheetId);
            
            if (success) {
                this.showMessage('Conexión exitosa con Google Sheets', 'success');
                testBtn.innerHTML = '<i class="fas fa-check"></i> Conexión OK';
                testBtn.style.background = 'var(--success-color)';
                
                // Habilitar botón de guardar
                document.getElementById('saveConfigBtn').disabled = false;
            } else {
                this.showMessage('Error al conectar con Google Sheets. Verifica tus credenciales.', 'error');
                testBtn.innerHTML = '<i class="fas fa-times"></i> Error';
                testBtn.style.background = 'var(--danger-color)';
            }
            
        } catch (error) {
            console.error('Error en prueba de conexión:', error);
            this.showMessage('Error en la prueba de conexión', 'error');
            testBtn.innerHTML = '<i class="fas fa-times"></i> Error';
            testBtn.style.background = 'var(--danger-color)';
        }
        
        // Restaurar botón después de 3 segundos
        setTimeout(() => {
            testBtn.innerHTML = originalText;
            testBtn.disabled = false;
            testBtn.style.background = '';
        }, 3000);
    }

    /**
     * Guarda la configuración de Google Sheets
     */
    async saveSheetsConfig() {
        const apiKey = document.getElementById('apiKeyInput').value.trim();
        const spreadsheetId = document.getElementById('spreadsheetIdInput').value.trim();
        
        if (!apiKey || !spreadsheetId) {
            this.showMessage('Por favor completa todos los campos', 'error');
            return;
        }
        
        try {
            const success = await this.sheetsAPI.configure(apiKey, spreadsheetId);
            
            if (success) {
                this.useSheets = true;
                this.updateSyncStatus('online', 'Conectado a Google Sheets');
                this.updateSyncIndicator();
                
                // Crear estructura inicial en la hoja
                await this.createSheetsStructure();
                
                this.showMessage('Configuración guardada correctamente', 'success');
                this.closeSyncConfig();
                
                // Sincronizar datos actuales
                await this.syncWithSheets();
                
            } else {
                this.showMessage('Error al guardar la configuración', 'error');
            }
            
        } catch (error) {
            console.error('Error al guardar configuración:', error);
            this.showMessage('Error al guardar la configuración', 'error');
        }
    }

    /**
     * Crea la estructura inicial en Google Sheets
     */
    async createSheetsStructure() {
        try {
            // La estructura se crea automáticamente al guardar los primeros datos
            console.log('Estructura de Google Sheets lista para usar');
        } catch (error) {
            console.error('Error al crear estructura:', error);
        }
    }

    /**
     * Sincroniza todos los datos con Google Sheets
     */
    async syncWithSheets() {
        if (!this.useSheets) {
            this.showMessage('Google Sheets no está configurado', 'warning');
            return;
        }
        
        const syncBtn = document.getElementById('syncNowBtn');
        const originalText = syncBtn.innerHTML;
        syncBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sincronizando...';
        syncBtn.disabled = true;
        
        try {
            const success = await this.sheetsAPI.syncAllData(
                this.transactions,
                this.budgets,
                this.recurringExpenses,
                this.monthlyTasks
            );
            
            if (success) {
                this.showMessage('Datos sincronizados correctamente', 'success');
                this.updateSyncStatus('online', 'Sincronizado');
                this.updateSyncIndicator();
            } else {
                this.showMessage('Error en la sincronización', 'error');
                this.updateSyncStatus('error', 'Error de sincronización');
            }
            
        } catch (error) {
            console.error('Error en sincronización:', error);
            this.showMessage('Error en la sincronización', 'error');
        } finally {
            syncBtn.innerHTML = originalText;
            syncBtn.disabled = false;
        }
    }

    /**
     * Exporta datos actuales a Google Sheets
     */
    async exportToSheets() {
        if (!this.useSheets) {
            this.showMessage('Configura Google Sheets primero', 'warning');
            return;
        }
        
        await this.syncWithSheets();
    }

    /**
     * Actualiza el indicador de sincronización
     */
    updateSyncStatus(status, message) {
        const syncStatus = document.getElementById('syncStatus');
        const syncText = document.getElementById('syncText');
        
        // Remover clases anteriores
        syncStatus.classList.remove('online', 'offline', 'error');
        
        // Agregar nueva clase y mensaje
        syncStatus.classList.add(status);
        syncText.textContent = message;
        
        // Actualizar icono según estado
        const icon = syncStatus.querySelector('i');
        switch (status) {
            case 'online':
                icon.className = 'fas fa-cloud';
                break;
            case 'offline':
                icon.className = 'fas fa-database';
                break;
            case 'error':
                icon.className = 'fas fa-exclamation-triangle';
                break;
        }
    }

    /**
     * Actualiza el indicador visual de sincronización
     */
    updateSyncIndicator() {
        const status = this.sheetsAPI.getConnectionStatus();
        const connectionStatus = document.getElementById('connectionStatus');
        const lastSyncTime = document.getElementById('lastSyncTime');
        const currentMode = document.getElementById('currentMode');
        const syncNowBtn = document.getElementById('syncNowBtn');
        const exportBtn = document.getElementById('exportSheetsBtn');
        
        if (status.isOnline) {
            connectionStatus.textContent = 'Conectado';
            connectionStatus.style.color = 'var(--success-color)';
            currentMode.textContent = 'Google Sheets';
            syncNowBtn.disabled = false;
            exportBtn.disabled = false;
        } else {
            connectionStatus.textContent = status.configured ? 'Desconectado' : 'No configurado';
            connectionStatus.style.color = status.configured ? 'var(--warning-color)' : 'var(--gray-500)';
            currentMode.textContent = 'Almacenamiento local';
            syncNowBtn.disabled = true;
            exportBtn.disabled = true;
        }
        
        if (status.lastSync) {
            const syncDate = new Date(status.lastSync);
            lastSyncTime.textContent = syncDate.toLocaleString('es-CO');
        } else {
            lastSyncTime.textContent = 'Nunca';
        }
    }

    /**
     * Actualiza el estado en el modal de configuración
     */
    updateSyncConfigStatus() {
        this.updateSyncIndicator();
    }

    /**
     * Muestra instrucciones de configuración
     */
    showSetupInstructions() {
        const instructions = this.sheetsAPI.getSetupInstructions();
        
        const message = `
            <h4>Configuración de Google Sheets API</h4>
            <ol>
                ${instructions.steps.map(step => `<li>${step}</li>`).join('')}
            </ol>
            <p><strong>Consola de Google Cloud:</strong> <a href="${instructions.apiConsoleUrl}" target="_blank">${instructions.apiConsoleUrl}</a></p>
            <p><strong>Google Sheets:</strong> <a href="${instructions.sheetsUrl}" target="_blank">${instructions.sheetsUrl}</a></p>
        `;
        
        // Crear modal temporal para instrucciones
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3><i class="fas fa-info-circle"></i> Instrucciones de Configuración</h3>
                    <button class="btn-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${message}
                </div>
                <div class="modal-footer">
                    <button class="btn-primary" onclick="this.closest('.modal').remove()">
                        Entendido
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    /**
     * Inicializa los componentes de presupuesto
     */
    initializeBudgetComponents() {
        // Poblar selector de meses
        this.populateMonthSelector();
        
        // Poblar selector de días para gastos recurrentes
        this.populateDaySelector();
        
        // Establecer mes actual como seleccionado
        const currentMonth = new Date().toISOString().slice(0, 7);
        document.getElementById('budgetMonth').value = currentMonth;
        this.currentBudgetMonth = currentMonth;
        
        // Cargar presupuesto del mes actual
        this.loadBudgetMonth();
        
        // Generar tareas del mes actual
        this.generateMonthlyTasks();
    }

    /**
     * Puebla el selector de meses disponibles
     */
    populateMonthSelector() {
        const monthSelect = document.getElementById('budgetMonth');
        monthSelect.innerHTML = '<option value="">Seleccionar mes</option>';
        
        // Generar últimos 12 meses y próximos 6 meses
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        // Meses pasados (12 meses)
        for (let i = 12; i >= 0; i--) {
            const date = new Date(currentYear, currentMonth - i, 1);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const monthValue = `${year}-${month}`;
            const monthName = date.toLocaleDateString('es-CO', { year: 'numeric', month: 'long' });
            
            const option = document.createElement('option');
            option.value = monthValue;
            option.textContent = monthName.charAt(0).toUpperCase() + monthName.slice(1);
            monthSelect.appendChild(option);
        }
        
        // Meses futuros (6 meses)
        for (let i = 1; i <= 6; i++) {
            const date = new Date(currentYear, currentMonth + i, 1);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const monthValue = `${year}-${month}`;
            const monthName = date.toLocaleDateString('es-CO', { year: 'numeric', month: 'long' });
            
            const option = document.createElement('option');
            option.value = monthValue;
            option.textContent = monthName.charAt(0).toUpperCase() + monthName.slice(1);
            monthSelect.appendChild(option);
        }
    }

    /**
     * Puebla el selector de días para gastos recurrentes
     */
    populateDaySelector() {
        const daySelect = document.getElementById('recurringDay');
        daySelect.innerHTML = '<option value="">Seleccionar día</option>';
        
        for (let i = 1; i <= 31; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = i;
            daySelect.appendChild(option);
        }
    }

    /**
     * Cambia entre vistas de la aplicación
     */
    switchView(view) {
        const transactionsView = document.getElementById('transactionsView');
        const budgetView = document.getElementById('budgetView');
        const transactionsBtn = document.getElementById('transactionsViewBtn');
        const budgetBtn = document.getElementById('budgetViewBtn');
        
        if (view === 'transactions') {
            transactionsView.style.display = 'block';
            budgetView.style.display = 'none';
            transactionsBtn.classList.add('active');
            budgetBtn.classList.remove('active');
        } else if (view === 'budget') {
            transactionsView.style.display = 'none';
            budgetView.style.display = 'block';
            transactionsBtn.classList.remove('active');
            budgetBtn.classList.add('active');
            
            // Actualizar datos de presupuesto al cambiar de vista
            this.loadBudgetMonth();
            this.renderRecurringExpenses();
            this.renderTasks();
        }
    }

    /**
     * Muestra el formulario de presupuesto
     */
    showBudgetForm() {
        const form = document.getElementById('budgetForm');
        form.style.display = 'block';
        
        // Establecer mes actual si no hay selección
        if (!this.currentBudgetMonth) {
            const currentMonth = new Date().toISOString().slice(0, 7);
            document.getElementById('budgetMonthInput').value = currentMonth;
        } else {
            document.getElementById('budgetMonthInput').value = this.currentBudgetMonth;
        }
        
        // Scroll al formulario
        form.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Maneja el envío del formulario de presupuesto
     */
    handleBudgetSubmit() {
        const month = document.getElementById('budgetMonthInput').value;
        const amount = parseFloat(document.getElementById('budgetAmount').value);
        
        if (!month || !amount || amount <= 0) {
            this.showMessage('Por favor completa todos los campos correctamente', 'error');
            return;
        }
        
        // Crear o actualizar presupuesto
        const budgetIndex = this.budgets.findIndex(b => b.month === month);
        const budget = {
            month,
            amount,
            createdAt: budgetIndex >= 0 ? this.budgets[budgetIndex].createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        if (budgetIndex >= 0) {
            this.budgets[budgetIndex] = budget;
            this.showMessage('Presupuesto actualizado correctamente', 'success');
        } else {
            this.budgets.push(budget);
            this.showMessage('Presupuesto creado correctamente', 'success');
        }
        
        // Guardar y actualizar interfaz
        this.saveToStorage();
        
        // Actualizar selector y cargar el mes
        document.getElementById('budgetMonth').value = month;
        this.currentBudgetMonth = month;
        this.loadBudgetMonth();
        
        // Limpiar formulario
        document.getElementById('budgetForm').reset();
        document.getElementById('budgetForm').style.display = 'none';
        
        // Regenerar tareas para el mes
        this.generateMonthlyTasks();
    }

    /**
     * Carga el presupuesto del mes seleccionado
     */
    loadBudgetMonth() {
        const monthSelect = document.getElementById('budgetMonth');
        const selectedMonth = monthSelect.value;
        
        if (!selectedMonth) {
            this.clearBudgetDisplay();
            return;
        }
        
        this.currentBudgetMonth = selectedMonth;
        
        // Buscar presupuesto para el mes
        const budget = this.budgets.find(b => b.month === selectedMonth);
        
        if (budget) {
            // Calcular gastos planificados y disponibles
            const plannedExpenses = this.calculatePlannedExpenses(selectedMonth);
            const available = budget.amount - plannedExpenses;
            
            // Actualizar interfaz
            document.getElementById('budgetTotal').textContent = this.formatCurrency(budget.amount);
            document.getElementById('plannedExpenses').textContent = this.formatCurrency(plannedExpenses);
            document.getElementById('availableBudget').textContent = this.formatCurrency(available);
            
            // Cambiar color según disponibilidad
            const availableElement = document.getElementById('availableBudget');
            if (available < 0) {
                availableElement.style.color = 'var(--danger-color)';
            } else if (available < budget.amount * 0.2) {
                availableElement.style.color = 'var(--warning-color)';
            } else {
                availableElement.style.color = 'var(--success-color)';
            }
        } else {
            this.clearBudgetDisplay();
        }
        
        // Actualizar tareas del mes
        this.generateMonthlyTasks();
        this.renderTasks();
    }

    /**
     * Limpia la visualización del presupuesto
     */
    clearBudgetDisplay() {
        document.getElementById('budgetTotal').textContent = '$0.00';
        document.getElementById('plannedExpenses').textContent = '$0.00';
        document.getElementById('availableBudget').textContent = '$0.00';
        document.getElementById('availableBudget').style.color = 'var(--primary-color)';
    }

    /**
     * Calcula los gastos planificados para un mes
     */
    calculatePlannedExpenses(month) {
        return this.recurringExpenses
            .filter(recurring => this.isRecurringActiveInMonth(recurring, month))
            .reduce((total, recurring) => total + recurring.amount, 0);
    }

    /**
     * Verifica si un gasto recurrente está activo en un mes específico
     */
    isRecurringActiveInMonth(recurring, month) {
        // Si no tiene fecha de inicio, está activo
        if (!recurring.startDate) return true;
        
        const startDate = new Date(recurring.startDate);
        const targetDate = new Date(month + '-01');
        
        return startDate <= targetDate;
    }

    /**
     * Muestra el formulario de gastos recurrentes
     */
    showRecurringForm() {
        document.getElementById('recurringForm').style.display = 'block';
        document.getElementById('addRecurringBtn').style.display = 'none';
    }

    /**
     * Oculta el formulario de gastos recurrentes
     */
    hideRecurringForm() {
        document.getElementById('recurringForm').style.display = 'none';
        document.getElementById('addRecurringBtn').style.display = 'block';
        document.getElementById('addRecurringForm').reset();
    }

    /**
     * Maneja el envío del formulario de gastos recurrentes
     */
    handleRecurringSubmit() {
        const description = document.getElementById('recurringDescription').value.trim();
        const amount = parseFloat(document.getElementById('recurringAmount').value);
        const tags = document.getElementById('recurringTags').value.trim();
        const day = parseInt(document.getElementById('recurringDay').value);
        
        if (!description || !amount || amount <= 0 || !day) {
            this.showMessage('Por favor completa todos los campos requeridos', 'error');
            return;
        }
        
        // Crear gasto recurrente
        const recurring = {
            id: Date.now().toString(),
            description,
            amount,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            day,
            startDate: new Date().toISOString(),
            active: true
        };
        
        this.recurringExpenses.push(recurring);
        this.saveToStorage();
        
        this.showMessage('Gasto recurrente agregado correctamente', 'success');
        this.hideRecurringForm();
        this.renderRecurringExpenses();
        
        // Regenerar tareas para el mes actual
        if (this.currentBudgetMonth) {
            this.generateMonthlyTasks();
            this.loadBudgetMonth();
        }
    }

    /**
     * Renderiza la lista de gastos recurrentes
     */
    renderRecurringExpenses() {
        const container = document.getElementById('recurringList');
        const activeRecurring = this.recurringExpenses.filter(r => r.active);
        
        if (activeRecurring.length === 0) {
            container.innerHTML = '<p class="empty-message">No hay gastos recurrentes configurados</p>';
            return;
        }
        
        container.innerHTML = '';
        
        activeRecurring.forEach(recurring => {
            const element = this.createRecurringElement(recurring);
            container.appendChild(element);
        });
    }

    /**
     * Crea un elemento HTML para un gasto recurrente
     */
    createRecurringElement(recurring) {
        const div = document.createElement('div');
        div.className = 'recurring-item';
        
        div.innerHTML = `
            <div class="recurring-item-info">
                <div class="recurring-item-description">${recurring.description}</div>
                <div class="recurring-item-details">
                    Día ${recurring.day} de cada mes • 
                    ${recurring.tags.map(tag => `#${tag}`).join(' ')}
                </div>
            </div>
            <div class="recurring-item-amount">${this.formatCurrency(recurring.amount)}</div>
            <div class="recurring-item-actions">
                <button class="btn-small btn-delete" onclick="financeManager.deleteRecurring('${recurring.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return div;
    }

    /**
     * Elimina un gasto recurrente
     */
    deleteRecurring(id) {
        if (confirm('¿Estás seguro de que deseas eliminar este gasto recurrente?')) {
            this.recurringExpenses = this.recurringExpenses.filter(r => r.id !== id);
            this.saveToStorage();
            this.renderRecurringExpenses();
            this.showMessage('Gasto recurrente eliminado correctamente', 'success');
            
            // Regenerar tareas
            if (this.currentBudgetMonth) {
                this.generateMonthlyTasks();
                this.loadBudgetMonth();
            }
        }
    }

    /**
     * Genera las tareas mensuales basadas en gastos recurrentes
     */
    generateMonthlyTasks() {
        if (!this.currentBudgetMonth) return;
        
        // Limpiar tareas existentes para el mes (excepto las que tienen gastos reales)
        this.monthlyTasks = this.monthlyTasks.filter(task => 
            task.month !== this.currentBudgetMonth || task.actualExpense
        );
        
        // Generar tareas para gastos recurrentes activos
        this.recurringExpenses
            .filter(recurring => recurring.active && this.isRecurringActiveInMonth(recurring, this.currentBudgetMonth))
            .forEach(recurring => {
                // Calcular fecha para la tarea
                const [year, month] = this.currentBudgetMonth.split('-');
                const day = Math.min(recurring.day, this.getDaysInMonth(parseInt(year), parseInt(month)));
                const taskDate = `${year}-${month.padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                
                // Verificar si ya existe una tarea similar
                const existingTask = this.monthlyTasks.find(task => 
                    task.month === this.currentBudgetMonth &&
                    task.recurringId === recurring.id
                );
                
                // Solo crear si no existe
                if (!existingTask) {
                    const task = {
                        id: `${recurring.id}-${this.currentBudgetMonth}`,
                        recurringId: recurring.id,
                        month: this.currentBudgetMonth,
                        description: recurring.description,
                        plannedAmount: recurring.amount,
                        actualAmount: null,
                        actualDate: null,
                        actualNotes: null,
                        tags: [...recurring.tags],
                        date: taskDate,
                        status: 'pending',
                        createdAt: new Date().toISOString()
                    };
                    
                    this.monthlyTasks.push(task);
                }
            });
        
        this.saveToStorage();
    }

    /**
     * Obtiene el número de días en un mes
     */
    getDaysInMonth(year, month) {
        return new Date(year, month, 0).getDate();
    }

    /**
     * Renderiza la lista de tareas del mes
     */
    renderTasks() {
        const container = document.getElementById('tasksList');
        if (!container) {
            console.error('Contenedor de tareas no encontrado');
            return;
        }
        
        const statusFilter = document.getElementById('taskStatusFilter');
        const filterValue = statusFilter ? statusFilter.value : 'all';
        
        // Filtrar tareas del mes actual
        let tasks = this.monthlyTasks.filter(task => task.month === this.currentBudgetMonth);
        
        // Aplicar filtro de estado
        if (filterValue !== 'all') {
            tasks = tasks.filter(task => task.status === filterValue);
        }
        
        // Ordenar por fecha y estado (pendientes primero)
        tasks.sort((a, b) => {
            if (a.status !== b.status) {
                return a.status === 'pending' ? -1 : 1;
            }
            return new Date(a.date) - new Date(b.date);
        });
        
        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-tasks-container">
                    <p class="empty-message">No hay tareas para este mes</p>
                    <div class="empty-tasks-actions">
                        <p class="empty-suggestion">Puedes agregar gastos recurrentes en la sección superior o registrar gastos reales directamente.</p>
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        // Crear contenedor principal
        const tasksContainer = document.createElement('div');
        tasksContainer.className = 'tasks-grid';
        
        tasks.forEach(task => {
            const element = this.createTaskElement(task);
            tasksContainer.appendChild(element);
        });
        
        container.appendChild(tasksContainer);
        
        console.log(`Renderizadas ${tasks.length} tareas para el mes ${this.currentBudgetMonth}`);
    }

    /**
     * Actualiza el selector de tipos de tarea para el formulario de gastos reales
     */
    updateTaskTypeSelector() {
        // Ya no necesitamos actualizar el selector ya que ahora es un campo de texto
        // Esta función queda vacía para mantener compatibilidad
    }

    /**
     * Crea un elemento HTML para una tarea
     */
    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-item ${task.status}`;
        
        // Calcular diferencia y estado
        const difference = task.actualAmount && task.plannedAmount ? task.actualAmount - task.plannedAmount : 0;
        const statusBadge = this.getTaskStatusBadge(task);
        
        // Crear tarjeta de comparación si hay gasto real y hay monto planeado
        let comparisonCard = '';
        if (task.actualAmount && task.plannedAmount) {
            comparisonCard = `
                <div class="task-comparison-card">
                    <div class="task-planned-section">
                        <div class="task-section-header">
                            <i class="fas fa-calendar-alt"></i>
                            <h5>Gasto Planificado</h5>
                        </div>
                        <div class="task-amount-display">${this.formatCurrency(task.plannedAmount)}</div>
                        <div class="task-date">Fecha planeada: ${this.formatDate(task.date)}</div>
                    </div>
                    <div class="task-actual-section">
                        <div class="task-section-header">
                            <i class="fas fa-receipt"></i>
                            <h5>Gasto Real</h5>
                        </div>
                        <div class="task-amount-display">${this.formatCurrency(task.actualAmount)}</div>
                        <div class="task-date">Fecha real: ${this.formatDate(task.actualDate)}</div>
                        ${task.actualNotes ? `<div class="task-notes">Notas: ${task.actualNotes}</div>` : ''}
                        <div class="task-difference ${difference >= 0 ? 'negative' : 'positive'}">
                            Diferencia: ${difference >= 0 ? '+' : ''}${this.formatCurrency(Math.abs(difference))}
                        </div>
                    </div>
                </div>
            `;
        } else if (task.actualAmount && !task.plannedAmount) {
            // Solo gasto real (sin planificación)
            comparisonCard = `
                <div class="task-comparison-card">
                    <div class="task-actual-section" style="grid-column: 1 / -1;">
                        <div class="task-section-header">
                            <i class="fas fa-receipt"></i>
                            <h5>Gasto Real Registrado</h5>
                        </div>
                        <div class="task-amount-display">${this.formatCurrency(task.actualAmount)}</div>
                        <div class="task-date">Fecha: ${this.formatDate(task.actualDate)}</div>
                        ${task.actualNotes ? `<div class="task-notes">Notas: ${task.actualNotes}</div>` : ''}
                    </div>
                </div>
            `;
        }
        
        div.innerHTML = `
            <div class="task-header">
                <div class="task-checkbox-container">
                    <input type="checkbox" 
                           id="task-${task.id}" 
                           class="task-checkbox-input"
                           ${task.status === 'completed' ? 'checked' : ''} 
                           onchange="financeManager.toggleTaskStatus('${task.id}')">
                    <label for="task-${task.id}" class="task-checkbox-label">
                        <div class="task-description">${task.description}</div>
                        <div class="task-status-badge ${statusBadge.class}">${statusBadge.text}</div>
                    </label>
                </div>
                <div class="task-amount">
                    ${task.actualAmount ? this.formatCurrency(task.actualAmount) : (task.plannedAmount ? this.formatCurrency(task.plannedAmount) : '$0.00')}
                </div>
            </div>
            
            ${comparisonCard}
            
            <div class="task-details">
                <div class="task-date">Planeado: ${this.formatDate(task.date)}</div>
                <div class="task-tags">
                    ${task.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')}
                </div>
            </div>
            
            ${!task.actualAmount && task.plannedAmount ? `
                <div class="task-actions">
                    <button class="btn-complete" onclick="financeManager.completeTask('${task.id}')">
                        <i class="fas fa-check"></i> Completar y Registrar Gasto
                    </button>
                </div>
            ` : task.actualAmount ? `
                <div class="task-actions">
                    <button class="btn-small btn-edit" onclick="financeManager.editActualExpense('${task.id}')">
                        <i class="fas fa-edit"></i> Editar Gasto Real
                    </button>
                </div>
            ` : ''}
        `;
        
        return div;
    }

    /**
     * Obtiene el badge de estado para una tarea
     */
    getTaskStatusBadge(task) {
        if (!task.actualAmount) {
            return { class: 'pending', text: 'Gasto Pendiente' };
        }
        
        const difference = task.actualAmount - task.plannedAmount;
        
        if (difference > 0) {
            return { class: 'over-budget', text: 'Excede Presupuesto' };
        } else if (difference < 0) {
            return { class: 'under-budget', text: 'Bajo Presupuesto' };
        } else {
            return { class: 'completed', text: 'Presupuesto Exacto' };
        }
    }

    /**
     * Maneja el envío del formulario de gastos reales
     */
    handleActualExpenseSubmit() {
        const taskDescription = document.getElementById('actualTaskDescription').value.trim();
        const actualDate = document.getElementById('actualExpenseDate').value;
        const actualAmount = parseFloat(document.getElementById('actualExpenseAmount').value);
        const actualNotes = document.getElementById('actualExpenseNotes').value.trim();
        
        if (!taskDescription || !actualDate || !actualAmount || actualAmount <= 0) {
            this.showMessage('Por favor completa todos los campos requeridos', 'error');
            return;
        }
        
        // Crear una nueva tarea con gasto real
        const taskId = `manual-${Date.now()}`;
        const task = {
            id: taskId,
            recurringId: null,
            month: this.currentBudgetMonth,
            description: taskDescription,
            plannedAmount: null, // No hay monto planeado
            actualAmount: actualAmount,
            actualDate: actualDate,
            actualNotes: actualNotes,
            tags: ['gasto-real'], // Etiqueta por defecto
            date: actualDate,
            status: 'completed',
            createdAt: new Date().toISOString(),
            completedAt: new Date().toISOString()
        };
        
        // Agregar a la lista de tareas
        this.monthlyTasks.push(task);
        
        // Crear transacción automáticamente
        const transaction = {
            id: Date.now().toString(),
            type: 'expense',
            description: taskDescription,
            amount: actualAmount,
            date: actualDate,
            tags: ['gasto-real'],
            image: null,
            createdAt: new Date().toISOString(),
            fromTask: true,
            taskId: taskId,
            plannedAmount: null,
            difference: 0
        };
        
        // Agregar transacción
        this.transactions.push(transaction);
        
        // Guardar cambios
        this.saveToStorage();
        
        // Actualizar interfaces
        this.updateSummary();
        this.renderTransactions();
        this.renderTasks();
        this.loadBudgetMonth(); // Actualizar presupuesto
        
        // Limpiar formulario
        document.getElementById('actualExpenseForm').reset();
        
        // Mostrar mensaje
        this.showMessage(`Gasto "${taskDescription}" registrado: ${this.formatCurrency(actualAmount)}`, 'success');
    }

    /**
     * Edita un gasto real existente
     */
    editActualExpense(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task || !task.actualAmount) return;
        
        // Llenar formulario con datos existentes
        document.getElementById('actualTaskDescription').value = task.description;
        document.getElementById('actualExpenseDate').value = task.actualDate;
        document.getElementById('actualExpenseAmount').value = task.actualAmount;
        document.getElementById('actualExpenseNotes').value = task.actualNotes || '';
        
        // Scroll al formulario
        document.querySelector('.actual-expense-form-section').scrollIntoView({ behavior: 'smooth' });
        
        // Cambiar texto del botón
        const submitBtn = document.querySelector('#actualExpenseForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-edit"></i> Actualizar Gasto Real';
        submitBtn.onclick = () => this.updateActualExpense(taskId);
    }

    /**
     * Actualiza un gasto real existente
     */
    updateActualExpense(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task) return;
        
        const taskDescription = document.getElementById('actualTaskDescription').value.trim();
        const actualDate = document.getElementById('actualExpenseDate').value;
        const actualAmount = parseFloat(document.getElementById('actualExpenseAmount').value);
        const actualNotes = document.getElementById('actualExpenseNotes').value.trim();
        
        if (!taskDescription || !actualDate || !actualAmount || actualAmount <= 0) {
            this.showMessage('Por favor completa todos los campos requeridos', 'error');
            return;
        }
        
        // Actualizar tarea
        task.description = taskDescription;
        task.actualAmount = actualAmount;
        task.actualDate = actualDate;
        task.actualNotes = actualNotes;
        task.completedAt = new Date().toISOString();
        
        // Actualizar transacción correspondiente
        const transaction = this.transactions.find(t => t.taskId === taskId);
        if (transaction) {
            transaction.description = taskDescription;
            transaction.amount = actualAmount;
            transaction.date = actualDate;
            transaction.difference = task.plannedAmount ? actualAmount - task.plannedAmount : 0;
        }
        
        // Guardar y actualizar
        this.saveToStorage();
        this.updateSummary();
        this.renderTransactions();
        this.renderTasks();
        this.loadBudgetMonth();
        
        // Restaurar formulario
        document.getElementById('actualExpenseForm').reset();
        const submitBtn = document.querySelector('#actualExpenseForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Registrar Gasto Real';
        submitBtn.onclick = null;
        
        this.showMessage('Gasto real actualizado correctamente', 'success');
    }

    /**
     * Cambia el estado de una tarea con checkbox
     */
    toggleTaskStatus(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task) return;
        
        const checkbox = document.getElementById(`task-${taskId}`);
        
        if (checkbox.checked) {
            // Marcar como completada - convertir en gasto real
            if (task.plannedAmount) {
                this.completeTaskFromCheckbox(taskId);
            } else {
                // Si no hay monto planeado, solo marcar como completada
                task.status = 'completed';
                task.completedAt = new Date().toISOString();
                this.saveToStorage();
                this.renderTasks();
                this.showMessage(`✅ "${task.description}" marcada como completada`, 'success');
            }
        } else {
            // Desmarcar - volver a pendiente
            this.uncompleteTask(taskId);
        }
    }

    /**
     * Completa una tarea desde el checkbox
     */
    completeTaskFromCheckbox(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task || task.status === 'completed') return;
        
        // Marcar como completada con el monto planeado
        task.actualAmount = task.plannedAmount;
        task.actualDate = new Date().toISOString().split('T')[0];
        task.actualNotes = 'Completado desde checklist';
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        
        // Crear transacción automáticamente
        const transaction = {
            id: Date.now().toString(),
            type: 'expense',
            description: task.description,
            amount: task.plannedAmount,
            date: task.actualDate,
            tags: [...task.tags],
            image: null,
            createdAt: new Date().toISOString(),
            fromTask: true,
            taskId: task.id,
            plannedAmount: task.plannedAmount,
            difference: 0
        };
        
        // Agregar transacción
        this.transactions.push(transaction);
        
        // Guardar cambios
        this.saveToStorage();
        
        // Actualizar interfaces
        this.updateSummary();
        this.renderTransactions();
        this.renderTasks();
        this.loadBudgetMonth(); // Actualizar presupuesto
        
        this.showMessage(`✅ "${task.description}" marcado como completado y agregado a gastos`, 'success');
    }

    /**
     * Desmarca una tarea (vuelve a pendiente)
     */
    uncompleteTask(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task || task.status !== 'completed') return;
        
        // Eliminar la transacción correspondiente
        const transactionIndex = this.transactions.findIndex(t => t.taskId === taskId);
        if (transactionIndex !== -1) {
            this.transactions.splice(transactionIndex, 1);
        }
        
        // Restablecer tarea a pendiente
        task.actualAmount = null;
        task.actualDate = null;
        task.actualNotes = null;
        task.status = 'pending';
        task.completedAt = null;
        
        // Guardar cambios
        this.saveToStorage();
        
        // Actualizar interfaces
        this.updateSummary();
        this.renderTransactions();
        this.renderTasks();
        this.loadBudgetMonth();
        
        this.showMessage(`↩️ "${task.description}" vuelto a pendiente`, 'info');
    }

    /**
     * Completa una tarea y la convierte en transacción
     */
    completeTask(taskId) {
        const task = this.monthlyTasks.find(t => t.id === taskId);
        if (!task || task.status === 'completed') return;
        
        // Confirmar acción
        if (!confirm(`¿Confirmar pago de "${task.description}" por ${this.formatCurrency(task.plannedAmount)}?`)) {
            return;
        }
        
        // Marcar como completada con el monto planeado
        task.actualAmount = task.plannedAmount;
        task.actualDate = new Date().toISOString().split('T')[0];
        task.actualNotes = 'Completado automáticamente';
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        
        // Crear transacción automáticamente
        const transaction = {
            id: Date.now().toString(),
            type: 'expense',
            description: task.description,
            amount: task.plannedAmount,
            date: task.actualDate,
            tags: [...task.tags],
            image: null,
            createdAt: new Date().toISOString(),
            fromTask: true,
            taskId: task.id,
            plannedAmount: task.plannedAmount,
            difference: 0
        };
        
        // Agregar transacción
        this.transactions.push(transaction);
        
        // Guardar cambios
        this.saveToStorage();
        
        // Actualizar interfaces
        this.updateSummary();
        this.renderTransactions();
        this.renderTasks();
        this.loadBudgetMonth(); // Actualizar presupuesto
        
        this.showMessage(`Gasto "${task.description}" registrado correctamente`, 'success');
    }

    /**
     * Establece la fecha actual como valor por defecto en el campo de fecha
     */
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    /**
     * Maneja el envío del formulario de transacción
     */
    handleFormSubmit() {
        // Obtener valores del formulario
        const type = document.getElementById('transactionType').value;
        const description = document.getElementById('description').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const date = document.getElementById('date').value;

        // Validar datos básicos
        if (!type || !description || !amount || !date) {
            this.showMessage('Por favor completa todos los campos requeridos', 'error');
            return;
        }

        // Crear objeto de transacción
        const transaction = {
            id: this.editingTransactionId || Date.now().toString(),
            type,
            description,
            amount,
            date,
            tags: [...this.currentTags],
            image: this.currentImageData,
            createdAt: this.editingTransactionId ? 
                this.transactions.find(t => t.id === this.editingTransactionId).createdAt : 
                new Date().toISOString()
        };

        // Guardar transacción
        if (this.editingTransactionId) {
            // Actualizar transacción existente
            const index = this.transactions.findIndex(t => t.id === this.editingTransactionId);
            this.transactions[index] = transaction;
            this.showMessage('Transacción actualizada correctamente', 'success');
        } else {
            // Agregar nueva transacción
            this.transactions.push(transaction);
            this.showMessage('Transacción agregada correctamente', 'success');
        }

        // Guardar en localStorage y actualizar interfaz
        this.saveToStorage();
        this.updateSummary();
        this.renderTransactions();
        this.updateTagFilter();
        
        // Limpiar formulario
        this.resetForm();
    }

    /**
     * Maneja el reseteo del formulario
     */
    handleFormReset() {
        this.resetForm();
    }

    /**
     * Reinicia el formulario a su estado inicial
     */
    resetForm() {
        document.getElementById('transactionForm').reset();
        this.setDefaultDate();
        this.currentTags = [];
        this.currentImageData = null;
        this.editingTransactionId = null;
        this.renderTags();
        this.hideImagePreview();
        
        // Cambiar texto del botón de submit
        const submitBtn = document.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Transacción';
    }

    /**
     * Agrega una etiqueta a la lista actual
     */
    addTag() {
        const tagInput = document.getElementById('tags');
        const tagValue = tagInput.value.trim();

        if (tagValue && !this.currentTags.includes(tagValue)) {
            this.currentTags.push(tagValue);
            this.renderTags();
            tagInput.value = '';
        }
    }

    /**
     * Renderiza las etiquetas actuales en la interfaz
     */
    renderTags() {
        const tagsList = document.getElementById('tagsList');
        tagsList.innerHTML = '';

        this.currentTags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'tag';
            tagElement.innerHTML = `
                ${tag}
                <span class="remove-tag" onclick="financeManager.removeTag('${tag}')">×</span>
            `;
            tagsList.appendChild(tagElement);
        });
    }

    /**
     * Elimina una etiqueta de la lista actual
     */
    removeTag(tagToRemove) {
        this.currentTags = this.currentTags.filter(tag => tag !== tagToRemove);
        this.renderTags();
    }

    /**
     * Maneja la carga de archivos de factura
     */
    handleFileUpload(event) {
        const file = event.target.files[0];
        if (file) {
            // Validar tipo de archivo
            if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
                this.showMessage('Por favor selecciona una imagen o un archivo PDF', 'error');
                return;
            }

            // Validar tamaño (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                this.showMessage('El archivo no debe superar los 5MB', 'error');
                return;
            }

            // Mostrar nombre del archivo
            document.getElementById('fileName').textContent = file.name;

            // Si es una imagen, mostrar vista previa
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.currentImageData = e.target.result;
                    this.showImagePreview(e.target.result);
                };
                reader.readAsDataURL(file);
            }
        }
    }

    /**
     * Muestra la vista previa de la imagen
     */
    showImagePreview(imageSrc) {
        const preview = document.getElementById('imagePreview');
        const img = document.getElementById('previewImg');
        
        img.src = imageSrc;
        preview.style.display = 'block';
    }

    /**
     * Oculta la vista previa de la imagen
     */
    hideImagePreview() {
        const preview = document.getElementById('imagePreview');
        preview.style.display = 'none';
        document.getElementById('fileName').textContent = '';
        document.getElementById('invoiceFile').value = '';
    }

    /**
     * Elimina la imagen actual
     */
    removeImage() {
        this.currentImageData = null;
        this.hideImagePreview();
    }

    /**
     * Abre el modal para escanear con cámara
     */
    async openScanModal() {
        const modal = document.getElementById('scanModal');
        modal.style.display = 'flex';

        try {
            // Solicitar acceso a la cámara
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            
            const video = document.getElementById('cameraVideo');
            video.srcObject = stream;
            
            // Guardar referencia para detener después
            this.currentStream = stream;
        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            this.showMessage('No se pudo acceder a la cámara. Verifica los permisos.', 'error');
            this.closeScanModal();
        }
    }

    /**
     * Cierra el modal de escaneo
     */
    closeScanModal() {
        const modal = document.getElementById('scanModal');
        modal.style.display = 'none';

        // Detener la cámara si está activa
        if (this.currentStream) {
            this.currentStream.getTracks().forEach(track => track.stop());
            this.currentStream = null;
        }
    }

    /**
     * Captura una imagen desde la cámara
     */
    captureImage() {
        const video = document.getElementById('cameraVideo');
        const canvas = document.getElementById('captureCanvas');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const context = canvas.getContext('2d');
        context.drawImage(video, 0, 0);
        
        // Convertir a base64
        const imageData = canvas.toDataURL('image/jpeg');
        this.currentImageData = imageData;
        
        // Mostrar vista previa
        this.showImagePreview(imageData);
        
        // Cerrar modal
        this.closeScanModal();
        
        this.showMessage('Imagen capturada correctamente', 'success');
    }

    /**
     * Actualiza los resúmenes financieros
     */
    updateSummary() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const balance = income - expenses;

        // Actualizar DOM
        document.getElementById('totalIncome').textContent = this.formatCurrency(income);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(expenses);
        document.getElementById('totalBalance').textContent = this.formatCurrency(balance);
    }

    /**
     * Renderiza la lista de transacciones
     */
    renderTransactions() {
        const container = document.getElementById('transactionsList');
        const filterType = document.getElementById('filterType').value;
        const filterTag = document.getElementById('filterTag').value;
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();

        // Filtrar transacciones
        let filteredTransactions = this.transactions.filter(transaction => {
            // Filtrar por tipo
            if (filterType !== 'all' && transaction.type !== filterType) {
                return false;
            }

            // Filtrar por etiqueta
            if (filterTag !== 'all' && !transaction.tags.includes(filterTag)) {
                return false;
            }

            // Filtrar por término de búsqueda
            if (searchTerm && !transaction.description.toLowerCase().includes(searchTerm)) {
                return false;
            }

            return true;
        });

        // Ordenar por fecha (más reciente primero)
        filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Limpiar contenedor
        container.innerHTML = '';

        if (filteredTransactions.length === 0) {
            container.innerHTML = '<p class="empty-message">No hay transacciones que coincidan con los filtros</p>';
            return;
        }

        // Renderizar cada transacción
        filteredTransactions.forEach(transaction => {
            const element = this.createTransactionElement(transaction);
            container.appendChild(element);
        });
    }

    /**
     * Crea un elemento HTML para una transacción
     */
    createTransactionElement(transaction) {
        const div = document.createElement('div');
        div.className = `transaction-item ${transaction.type}`;
        
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        const amountPrefix = transaction.type === 'income' ? '+' : '-';
        
        div.innerHTML = `
            <div class="transaction-header">
                <span class="transaction-description">${transaction.description}</span>
                <span class="transaction-amount ${amountClass}">
                    ${amountPrefix}${this.formatCurrency(transaction.amount)}
                </span>
            </div>
            <div class="transaction-details">
                <span class="transaction-date">${this.formatDate(transaction.date)}</span>
                <div class="transaction-tags">
                    ${transaction.tags.map(tag => `<span class="transaction-tag">${tag}</span>`).join('')}
                </div>
            </div>
            ${transaction.image ? `
                <div style="margin-top: 10px;">
                    <img src="${transaction.image}" alt="Factura" style="max-width: 100px; height: auto; border-radius: 4px; cursor: pointer;" onclick="financeManager.viewImage('${transaction.image}')">
                </div>
            ` : ''}
            <div class="transaction-actions">
                <button class="btn-small btn-edit" onclick="financeManager.editTransaction('${transaction.id}')">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-small btn-delete" onclick="financeManager.deleteTransaction('${transaction.id}')">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        `;
        
        return div;
    }

    /**
     * Edita una transacción existente
     */
    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (!transaction) return;

        // Cargar datos en el formulario
        document.getElementById('transactionType').value = transaction.type;
        document.getElementById('description').value = transaction.description;
        document.getElementById('amount').value = transaction.amount;
        document.getElementById('date').value = transaction.date;
        
        // Cargar etiquetas
        this.currentTags = [...transaction.tags];
        this.renderTags();
        
        // Cargar imagen si existe
        if (transaction.image) {
            this.currentImageData = transaction.image;
            this.showImagePreview(transaction.image);
        }
        
        // Establecer modo de edición
        this.editingTransactionId = id;
        
        // Cambiar texto del botón
        const submitBtn = document.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Transacción';
        
        // Scroll al formulario
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Elimina una transacción
     */
    deleteTransaction(id) {
        if (confirm('¿Estás seguro de que deseas eliminar esta transacción?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveToStorage();
            this.updateSummary();
            this.renderTransactions();
            this.updateTagFilter();
            this.showMessage('Transacción eliminada correctamente', 'success');
        }
    }

    /**
     * Actualiza el filtro de etiquetas
     */
    updateTagFilter() {
        const filterTag = document.getElementById('filterTag');
        const allTags = new Set();
        
        // Recolectar todas las etiquetas únicas
        this.transactions.forEach(transaction => {
            transaction.tags.forEach(tag => allTags.add(tag));
        });
        
        // Limpiar y repoblar el select
        filterTag.innerHTML = '<option value="all">Todas las etiquetas</option>';
        
        Array.from(allTags).sort().forEach(tag => {
            const option = document.createElement('option');
            option.value = tag;
            option.textContent = tag;
            filterTag.appendChild(option);
        });
    }

    /**
     * Muestra una imagen en tamaño completo
     */
    viewImage(imageSrc) {
        window.open(imageSrc, '_blank');
    }

    /**
     * Formatea un valor como moneda
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 2
        }).format(amount);
    }

    /**
     * Formatea una fecha para mostrar
     */
    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('es-CO', options);
    }

    /**
     * Muestra un mensaje al usuario
     */
    showMessage(message, type = 'info') {
        // Crear elemento de mensaje
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
        `;
        
        // Establecer color según tipo
        switch (type) {
            case 'success':
                messageDiv.style.backgroundColor = '#10b981';
                break;
            case 'error':
                messageDiv.style.backgroundColor = '#ef4444';
                break;
            case 'warning':
                messageDiv.style.backgroundColor = '#f59e0b';
                break;
            default:
                messageDiv.style.backgroundColor = '#3b82f6';
        }
        
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        // Remover después de 3 segundos
        setTimeout(() => {
            messageDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(messageDiv);
            }, 300);
        }, 3000);
    }

    /**
     * Guarda los datos en localStorage o Google Sheets
     */
    async saveToStorage() {
        if (this.useSheets) {
            // Guardar en Google Sheets (en segundo plano)
            try {
                await this.sheetsAPI.syncAllData(
                    this.transactions,
                    this.budgets,
                    this.recurringExpenses,
                    this.monthlyTasks
                );
                console.log('Datos sincronizados con Google Sheets');
            } catch (error) {
                console.error('Error al sincronizar con Google Sheets:', error);
                // Continuar guardando en localStorage como backup
            }
        }
        
        // Siempre guardar en localStorage como backup
        localStorage.setItem('financeTransactions', JSON.stringify(this.transactions));
        localStorage.setItem('financeBudgets', JSON.stringify(this.budgets));
        localStorage.setItem('financeRecurring', JSON.stringify(this.recurringExpenses));
        localStorage.setItem('financeTasks', JSON.stringify(this.monthlyTasks));
    }

    /**
     * Carga los datos desde localStorage o Google Sheets
     */
    async loadFromStorage() {
        let loadedFromSheets = false;
        
        // Intentar cargar desde Google Sheets primero
        if (this.useSheets) {
            try {
                const sheetsData = await this.sheetsAPI.loadAllData();
                if (sheetsData) {
                    this.transactions = sheetsData.transactions || [];
                    this.budgets = sheetsData.budgets || [];
                    this.recurringExpenses = sheetsData.recurring || [];
                    this.monthlyTasks = sheetsData.tasks || [];
                    loadedFromSheets = true;
                    console.log('Datos cargados desde Google Sheets');
                }
            } catch (error) {
                console.error('Error al cargar desde Google Sheets:', error);
            }
        }
        
        // Si no se pudo cargar desde Sheets, cargar desde localStorage
        if (!loadedFromSheets) {
            // Cargar transacciones
            const stored = localStorage.getItem('financeTransactions');
            if (stored) {
                try {
                    this.transactions = JSON.parse(stored);
                    console.log(`Cargadas ${this.transactions.length} transacciones desde localStorage`);
                } catch (error) {
                    console.error('Error al cargar transacciones desde localStorage:', error);
                    this.transactions = [];
                }
            } else {
                this.transactions = [];
            }

            // Cargar presupuestos
            const storedBudgets = localStorage.getItem('financeBudgets');
            if (storedBudgets) {
                try {
                    this.budgets = JSON.parse(storedBudgets);
                    console.log(`Cargados ${this.budgets.length} presupuestos desde localStorage`);
                } catch (error) {
                    console.error('Error al cargar presupuestos desde localStorage:', error);
                    this.budgets = [];
                }
            } else {
                this.budgets = [];
            }

            // Cargar gastos recurrentes
            const storedRecurring = localStorage.getItem('financeRecurring');
            if (storedRecurring) {
                try {
                    this.recurringExpenses = JSON.parse(storedRecurring);
                    console.log(`Cargados ${this.recurringExpenses.length} gastos recurrentes desde localStorage`);
                } catch (error) {
                    console.error('Error al cargar gastos recurrentes desde localStorage:', error);
                    this.recurringExpenses = [];
                }
            } else {
                this.recurringExpenses = [];
            }

            // Cargar tareas mensuales
            const storedTasks = localStorage.getItem('financeTasks');
            if (storedTasks) {
                try {
                    this.monthlyTasks = JSON.parse(storedTasks);
                    console.log(`Cargadas ${this.monthlyTasks.length} tareas desde localStorage`);
                } catch (error) {
                    console.error('Error al cargar tareas desde localStorage:', error);
                    this.monthlyTasks = [];
                }
            } else {
                this.monthlyTasks = [];
            }
        }
    }

    /**
     * Exporta los datos a un archivo JSON
     */
    exportData() {
        const dataStr = JSON.stringify(this.transactions, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `finanzas_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showMessage('Datos exportados correctamente', 'success');
    }

    /**
     * Importa datos desde un archivo JSON
     */
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (Array.isArray(importedData)) {
                    // Validar estructura de los datos
                    const isValid = importedData.every(item => 
                        item.id && item.type && item.description && 
                        typeof item.amount === 'number' && item.date
                    );
                    
                    if (isValid) {
                        if (confirm('¿Deseas reemplazar todos los datos actuales con los importados?')) {
                            this.transactions = importedData;
                            this.saveToStorage();
                            this.updateSummary();
                            this.renderTransactions();
                            this.updateTagFilter();
                            this.showMessage('Datos importados correctamente', 'success');
                        }
                    } else {
                        this.showMessage('El formato de los datos no es válido', 'error');
                    }
                } else {
                    this.showMessage('El archivo debe contener un array de transacciones', 'error');
                }
            } catch (error) {
                console.error('Error al importar datos:', error);
                this.showMessage('Error al procesar el archivo', 'error');
            }
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Limpiar input
    }
}

// ============================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================================

// Crear instancia global del gestor
let financeManager;

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    financeManager = new FinanceManager();
    
    // Agregar estilos para animaciones de mensajes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    console.log('Aplicación lista para usar');
});

// ============================================
// FUNCIONES GLOBALES PARA ACCESO RÁPIDO
// ============================================

// Estas funciones permiten acceder a métodos del gestor desde atributos onclick en el HTML
window.viewImage = (src) => financeManager.viewImage(src);
window.deleteTransaction = (id) => financeManager.deleteTransaction(id);
window.editTransaction = (id) => financeManager.editTransaction(id);
window.deleteRecurring = (id) => financeManager.deleteRecurring(id);
window.toggleTaskStatus = (id) => financeManager.toggleTaskStatus(id);
window.completeTask = (id) => financeManager.completeTask(id);
window.editActualExpense = (id) => financeManager.editActualExpense(id);
