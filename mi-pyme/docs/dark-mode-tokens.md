# Tokens de modo oscuro

El sidebar usa `--color-sidebar-item-hover` para distinguir el estado hover sin
volver el fondo claro en modo oscuro. En `[data-theme="dark"]` y en el modo
oscuro automático se resuelve a `#1E293B`, manteniendo texto blanco y un
contraste legible.

El elemento seleccionado usa `--color-sidebar-item-active`,
`--color-sidebar-item-active-text` y `--color-sidebar-item-active-indicator`.
En modo oscuro, el fondo es `#12372D`, el texto usa el token de máximo contraste
(`--color-text-primary`) y una barra e icono en el color primario lo distinguen
del hover. El estilo activo se mantiene al pasar el puntero.

El estado hover conserva `--color-sidebar-item-hover` y el foco visible usa
`--color-ring`. Los componentes compartidos deben usar tokens semánticos en
lugar de colores grises fijos.
