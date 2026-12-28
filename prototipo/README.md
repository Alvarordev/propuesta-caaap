# Prototipo · Gestión y MRV de proyectos (CAAAP)

Mockup navegable para la propuesta. Datos 100 % ficticios.
El mapa usa teselas de Esri (requiere internet); las fotos de evidencia son ilustraciones generadas.

```bash
npm install
npm run dev   # http://localhost:5173
```

## Rutas
| URL | Vista |
|---|---|
| `/ideas` · `/ideas?vista=cerradas` | Banco de ideas (en curso / archivadas y rechazadas) |
| `/ideas/IDEA-001` | Idea abierta en panel lateral |
| `/proyectos?vista=grilla\|lista\|tabla&estado=ejecucion` | Proyectos |
| `/proyectos/PRY-2026-014` | Página de proyecto |
| `/timeline?zoom=mes\|trimestre` | Cronograma global |
| `/calendario?mes=2027-01` | Calendario |
| `/verificacion?estado=pendiente` · `/verificacion/AV-0148` | Bandeja de verificación de avances |
| `/reportes?vista=tablero\|matriz\|narrativo&proyecto=…&financiador=f1` | Tablero, matriz ITT, informe narrativo |
| `/mapa?proyecto=…&sitio=p3-0&ideas=1` | Mapa de intervención y galería |
| `/actores?tipo=financiador&vista=relaciones` · `/actores/ACT-01` | Actores aliados (directorio, relaciones, ficha) |
| `/auditoria?entidad=idea&ev=EV-000060` | Registro de auditoría con antes/después |
| `/asistente?rol=coordinacion\|tecnico\|comunidad\|financiador` | Asistente IA con permisos por rol |

Estilos base adaptados de Gr8r Studio (MIT): ver `LICENSE-gr8r-studio.txt`.
