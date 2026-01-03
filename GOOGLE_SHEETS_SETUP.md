# 📊 Configuración de Google Sheets API

## 🎯 ¿Qué obtienes con Google Sheets?

- ✅ **Sincronización automática** entre dispositivos
- ✅ **Acceso desde teléfono y PC**  
- ✅ **Backup en la nube** seguro
- ✅ **Exportación a Excel** con un clic
- ✅ **Colaboración** (puedes compartir con familiares)
- ✅ **100% gratuito** hasta 15GB

## 🚀 Configuración en 5 Minutos

### Paso 1: Crear Proyecto en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Haz clic en **"Seleccionar un proyecto"** → **"NUEVO PROYECTO"**
3. Nombre: `Gestor Finanzas` (o el que prefieras)
4. Haz clic en **"CREAR"**

### Paso 2: Habilitar Google Sheets API

1. En el menú ☰ → **"API y servicios"** → **"Biblioteca"**
2. Busca: **"Google Sheets API"**
3. Selecciona la primera opción y haz clic en **"HABILITAR"**

### Paso 3: Crear Credenciales (API Key)

1. Ve a **"API y servicios"** → **"Credenciales"**
2. Haz clic en **"+ CREAR CREDENCIALES"** → **"Clave de API"**
3. Haz clic en **"RESTRINGIR CLAVE"**
4. En **"Restricciones de API"** → **"Google Sheets API"**
5. En **"Restricciones de aplicaciones"** → **"Sitios web HTTP"**
6. Agrega: `http://localhost:8000` y `http://127.0.0.1:8000`
7. Haz clic en **"CREAR"**
8. **Copia tu API Key** (la necesitarás en la app)

### Paso 4: Crear Hoja de Cálculo

1. Ve a [Google Sheets](https://sheets.google.com)
2. Haz clic en **"Crear"** → **"Hoja de cálculo en blanco"**
3. Nombra: `Mis Finanzas Personales`
4. La URL será: `https://docs.google.com/spreadsheets/d/[ID]/edit`
5. **Copia el ID** (la parte entre `/d/` y `/edit`)

### Paso 5: Configurar en la Aplicación

1. Abre la aplicación web
2. Haz clic en el botón **"Configurar"** en la cabecera
3. Ingresa tu **API Key** y **Spreadsheet ID**
4. Haz clic en **"Probar Conexión"**
5. Si todo está bien, haz clic en **"Guardar Configuración"**

## 🔧 Ejemplo de Configuración

```
API Key: AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxx
Spreadsheet ID: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
```

## 📱 Estructura de la Hoja de Cálculo

La aplicación creará automáticamente estas hojas:

| Hoja | Contenido |
|------|----------|
| **Transacciones** | Todas tus transacciones (ingresos/gastos) |
| **Presupuestos** | Presupuestos mensuales configurados |
| **GastosRecurrentes** | Gastos automáticos mensuales |
| **TareasMensuales** | Tareas pendientes y completadas |

## 🔄 Flujo de Sincronización

### Automático
- Cuando agregas/editas algo → Se guarda en Google Sheets
- Cuando abres la app → Carga datos desde Google Sheets
- Siempre tienes backup en localStorage

### Manual
- Botón **"Sincronizar Ahora"** → Forzar sincronización
- Botón **"Exportar a Sheets"** → Enviar datos actuales

## 🛠️ Solución de Problemas

### "Error de conexión"
- ✅ Verifica que la API Key sea correcta
- ✅ Confirma que el Spreadsheet ID sea válido
- ✅ Asegúrate de haber habilitado Google Sheets API

### "Permisos denegados"
- ✅ Revisa las restricciones de tu API Key
- ✅ Asegúrate de incluir `localhost:8000` en sitios permitidos

### "No se encuentran los datos"
- ✅ Verifica que la hoja de cálculo exista
- ✅ Confirma que tengas permisos de edición

## 🌐 Acceso Multi-dispositivo

### Desde el Teléfono
1. Abre la misma URL en el navegador de tu teléfono
2. La configuración se carga automáticamente
3. Tus datos estarán sincronizados

### Desde otra PC
1. Abre la aplicación en otro navegador
2. Configura con la misma API Key y Spreadsheet ID
3. ¡Listo! Tendrás los mismos datos

## 💡 Tips de Uso

### Seguridad
- 🔒 Tu API Key es privada, no la compartas
- 🔒 Solo tú tienes acceso a tu hoja de cálculo
- 🔒 Los datos nunca salen de tu cuenta de Google

### Rendimiento
- ⚡ La sincronización es instantánea
- ⚡ Puedes seguir usando la app mientras se sincroniza
- ⚡ Si falla Google Sheets, usa localStorage automáticamente

### Colaboración
- 👥 Puedes compartir tu hoja con familiares
- 👥 Todos pueden ver/editar los datos
- 👥 Ideal para finanzas familiares

## 📊 Límites y Cuotas

### Google Sheets API (Gratis)
- ✅ **100 solicitudes/ minuto** (más que suficiente)
- ✅ **10,000 solicitudes/día** 
- ✅ **15 GB almacenamiento** en Google Drive

### Para tu uso
- 📈 Con 100 transacciones/mes: 0.03% del límite diario
- 📈 Con sincronización cada 5 minutos: 288 solicitudes/día
- 📈 Tienes margen para MUCHO más

## 🎉 ¡Listo para Usar!

Una vez configurado:
1. **Todos tus dispositivos** estarán sincronizados
2. **Tus datos están seguros** en la nube
3. **Puedes exportar** a Excel cuando quieras
4. **No perderás nada** si tu PC falla

---

### ¿Necesitas Ayuda?

Si tienes problemas:
1. Revisa los pasos anteriores
2. Verifica la consola del navegador (F12)
3. Asegúrate de tener conexión a internet
4. Prueba con una nueva hoja de cálculo

**¡Disfruta de tus finanzas sincronizadas en la nube!** 🚀
