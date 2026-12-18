# Tokens de modo oscuro

El sidebar usa `--color-sidebar-item-hover` para distinguir el estado hover sin
volver el fondo claro en modo oscuro. En `[data-theme="dark"]` y en el modo
oscuro automático se resuelve a `#1E293B`, manteniendo texto blanco y un
contraste legible.

Los estados activos mantienen el fondo semitransparente de `--color-muted`, y
el foco visible usa `--color-ring`. Los componentes compartidos deben usar
tokens semánticos en lugar de colores grises fijos.
