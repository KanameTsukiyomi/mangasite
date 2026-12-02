/**
 * Aplica las variables CSS de color desde site_settings al :root del documento.
 * Llamado por ThemeProvider al iniciar la app.
 *
 * Ignora los valores heredados del tema rojo oscuro antiguo ("MangaSite")
 * para que prevalezca el nuevo tema Sakura Twilight de 801toons salvo que
 * el administrador configure otros colores personalizados.
 */
const LEGACY_DEFAULTS: Record<string, string> = {
  color_primary:    '#e11d48',
  color_secondary:  '#1e1b4b',
  color_bg:         '#0f0f0f',
  color_card:       '#1a1a2e',
  color_text:       '#f1f5f9',
  color_text_muted: '#94a3b8',
  color_accent:     '#f59e0b',
  color_border:     '#2d2d44',
};

export function applyTheme(settings: Record<string, string>, force = false) {
  const root = document.documentElement;
  const colorKeys: Record<string, string> = {
    color_primary:    '--color-primary',
    color_secondary:  '--color-secondary',
    color_bg:         '--color-bg',
    color_card:       '--color-card',
    color_text:       '--color-text',
    color_text_muted: '--color-text-muted',
    color_accent:     '--color-accent',
    color_border:     '--color-border',
  };

  for (const [key, cssVar] of Object.entries(colorKeys)) {
    const val = settings[key];
    if (!val) continue;
    if (!force && LEGACY_DEFAULTS[key] && val.toLowerCase() === LEGACY_DEFAULTS[key]) {
      continue;
    }
    root.style.setProperty(cssVar, val);
  }

  // También actualizar el nombre del sitio si fue personalizado
  if (settings.site_name && settings.site_name !== 'MangaSite') {
    document.title = settings.site_name;
  }
}
