# Gestor de Gastos e Ingresos con Presupuesto Mensual

Una aplicación web completa para gestionar finanzas personales con sistema de presupuestos mensuales y tareas automáticas.

## 🌟 Características Principales

### 💰 Gestión de Transacciones
- **Registro de ingresos y gastos** con descripción, monto, fecha y etiquetas
- **Sistema de etiquetas (tags)** para categorizar transacciones
- **Carga y escaneo de facturas** (imágenes y PDFs)
- **Filtros avanzados** por tipo, etiqueta y búsqueda
- **Edición y eliminación** de transacciones

### 📅 Presupuesto Mensual
- **Configuración de presupuestos** por mes
- **Seguimiento en tiempo real** de gastos planificados vs disponibles
- **Indicadores visuales** de estado financiero (verde/amarillo/rojo)
- **Navegación entre meses** (pasados y futuros)

### 🔄 Gastos Recurrentes
- **Configuración de gastos mensuales automáticos** (ej: mensualidad universidad)
- **Día específico del mes** para cada gasto recurrente
- **Etiquetas personalizadas** para cada gasto
- **Activación/desactivación** de gastos recurrentes

### ✅ Sistema de Tareas
- **Generación automática de tareas** basadas en gastos recurrentes
- **Confirmación con un clic** para convertir tareas en gastos reales
- **Registro automático** en el historial de transacciones
- **Filtro por estado** (pendientes/completadas)

### 💾 Almacenamiento
- **Persistencia local** con localStorage
- **Exportación de datos** en formato JSON
- **Importación de datos** desde archivos JSON

## 🚀 Cómo Usar

### 1. Configurar Presupuesto Mensual
1. Ve a la sección **"Presupuesto Mensual"**
2. Selecciona el mes que deseas configurar
3. Haz clic en **"Crear Presupuesto"**
4. Ingresa el monto total disponible para el mes

### 2. Agregar Gastos Recurrentes
1. En la sección de presupuesto, haz clic en **"Agregar Gasto Recurrente"**
2. Completa los datos:
   - **Descripción**: Ej: "Mensualidad Universidad"
   - **Monto**: Ej: 3500000
   - **Etiquetas**: Ej: "educacion, mensualidad"
   - **Día del mes**: Ej: 5 (si se paga el día 5 de cada mes)
3. La tarea se generará automáticamente cada mes

### 3. Confirmar Pagos (Tareas)
1. En la sección **"Tareas del Mes"** verás todos los gastos recurrentes pendientes
2. Haz clic en **"Completar y Registrar Gasto"** o marca el checkbox
3. Confirma el pago en el diálogo
4. El gasto se registrará automáticamente en tu historial

### 4. Registrar Transacciones Manuales
1. Ve a la sección **"Transacciones"**
2. Completa el formulario con:
   - Tipo (Ingreso/Gasto)
   - Descripción
   - Monto
   - Etiquetas (opcional)
   - Fecha
   - Factura (opcional)
3. Guarda la transacción

## 🎯 Flujo de Trabajo Ejemplo

### Escenario: Mensualidad Universitaria
1. **Configuración inicial**:
   - Creas un gasto recurrente "Mensualidad Universidad" por $3,500,000
   - Configuras que se genere el día 5 de cada mes
   - Agregas etiquetas: "educacion", "mensualidad"

2. **Cada mes**:
   - El sistema crea automáticamente una tarea el día 5
   - Recibes una notificación visual en la sección de tareas
   - La tarea muestra: "Mensualidad Universidad - $3,500,000"

3. **Confirmación del pago**:
   - Haces clic en "Completar y Registrar Gasto"
   - Confirmas el pago
   - **Automáticamente**:
     - La tarea se marca como completada
     - Se crea una transacción de gasto en tu historial
     - Se actualiza tu balance total
     - Se descuenta de tu presupuesto disponible

## 🛠️ Tecnologías Utilizadas

- **HTML5 Semántico**: Estructura accesible y bien organizada
- **CSS3 Moderno**: Diseño responsive con Grid y Flexbox
- **JavaScript Vanilla**: Sin dependencias externas
- **Font Awesome**: Iconos profesionales
- **LocalStorage**: Persistencia de datos local

## 📱 Características Técnicas

- **Responsive Design**: Funciona en móviles, tablets y desktop
- **Sin Backend**: Todo funciona en el navegador
- **Datos Seguros**: Información almacenada localmente
- **Rendimiento Optimizado**: Carga rápida y fluida
- **Código Comentado**: Fácil de modificar y mantener

## 🎨 Personalización

### Colores y Tema
Los colores están definidos en variables CSS en `styles.css`:
```css
:root {
    --primary-color: #4f46e5;
    --success-color: #10b981;
    --danger-color: #ef4444;
    --warning-color: #f59e0b;
}
```

### Moneda
La aplicación está configurada para pesos colombianos (COP), pero puedes cambiarla en la función `formatCurrency()`.

## 📁 Estructura del Proyecto

```
gestor-gastos/
├── index.html          # Estructura HTML principal
├── styles.css          # Estilos CSS completos
├── script.js           # Lógica JavaScript
└── README.md           # Documentación
```

## 🔧 Instalación

1. **Clona o descarga** los archivos
2. **Abre `index.html`** en tu navegador web
3. **¡Listo!** No requiere instalación ni configuración

## 💡 Tips de Uso

- **Etiquetas consistentes**: Usa las mismas etiquetas para gastos similares
- **Presupuestos realistas**: Configura presupuestos basados en tus ingresos
- **Revisa tareas pendientes**: Revisa regularmente la sección de tareas
- **Exporta datos**: Haz respaldos periódicos de tu información
- **Usa facturas**: Adjunta comprobantes para mejor control

## 🐛 Solución de Problemas

### Problemas Comunes
- **No se guardan los datos**: Verifica que localStorage esté habilitado
- **Las tareas no aparecen**: Asegúrate de tener gastos recurrentes configurados
- **La cámara no funciona**: Revisa los permisos del navegador

### Soporte
Si encuentras algún problema, revisa la consola del navegador (F12) para ver mensajes de error.

## 📄 Licencia

Este proyecto es de código abierto y gratuito. Puedes modificarlo y distribuirlo según tus necesidades.

---

**¡Controla tus finanzas de manera inteligente y automatizada!** 🚀
