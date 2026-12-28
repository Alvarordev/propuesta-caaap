# Propuesta CAAAP · Sistema de gestión y MRV de proyectos

Propuesta para un sistema de gestión, monitoreo, reporte y verificación (MRV) de proyectos comunitarios: de la idea al informe verificado.

## Contenido

| Carpeta | Qué es |
|---|---|
| [`prototipo/`](prototipo/) | Mockup navegable (Vite, JavaScript sin framework). Banco de ideas, proyectos, timeline, calendario, verificación, reportes, mapa, asistente IA, actores y auditoría. |
| [`propuesta/`](propuesta/) | Landing narrativa de la propuesta (HTML/CSS/JS estático) con capturas y videos del prototipo. |
| [`documento/`](documento/) | Propuesta técnica en PDF ([`propuesta-caaap.pdf`](documento/propuesta-caaap.pdf)) con diagramas Mermaid, generada desde `propuesta.html`. |

Los datos del prototipo son de ejemplo.

## En línea

- Landing: https://propuesta-caaap-178-156-230-233.sslip.io
- Prototipo: https://prototipo-caaap-178-156-230-233.sslip.io

Desplegados en Dokploy (proyecto `propuesta-caaap`) con los `Dockerfile` de cada carpeta.

## Ejecutar

Prototipo:

```bash
cd prototipo
npm install
npm run dev
```

Landing (cualquier servidor estático):

```bash
python3 -m http.server 5175 -d propuesta
```

Regenerar capturas y videos de la landing (con el prototipo corriendo en el puerto 5174):

```bash
cd prototipo
node scripts/capture.mjs http://localhost:5174
```

Regenerar el PDF:

```bash
cd documento
npm install
npm run pdf
```

## Créditos

Los estilos base del prototipo se adaptaron de [Gr8r Studio](https://github.com/gr8rstudio/gr8r-studio) (licencia MIT, ver `prototipo/LICENSE-gr8r-studio.txt`).
