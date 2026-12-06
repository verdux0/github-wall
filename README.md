# GitHub Wall 💬

Un **muro de comentarios para tu perfil de GitHub**, como los muros de las redes sociales de antes. Cualquier persona o empresa deja un comentario firmado con su cuenta de GitHub, tú decides cuáles se muestran, y tu README los enseña como una tarjeta SVG.

**Sin servidor y sin base de datos.** Los comentarios son *issues* de tu repo de perfil, la aprobación es una etiqueta y una GitHub Action dibuja el SVG y lo guarda en el repo.

<p>
  <img alt="Plantilla list, tema claro" src="examples/list-light.svg" width="48%" />
  <img alt="Plantilla cards, tema oscuro" src="examples/cards-dark.svg" width="48%" />
</p>

> *English summary:* GitHub Wall turns approved issues on your profile repository into an SVG "guestbook" for your profile README. No server, no database: issues are the storage, a label is the approval and a GitHub Action renders the image.

## Cómo funciona

1. Tu README muestra `muro.svg` y un enlace **"Deja tu comentario"** que abre un formulario de issue en tu repo de perfil.
2. Quien comenta rellena el formulario. GitHub guarda su usuario, avatar, fecha, título y mensaje, y le pone la etiqueta `muro`.
3. Tú añades la etiqueta **`aprobado`** a los que quieras mostrar (también desde la app móvil de GitHub).
4. La Action se dispara con cada cambio en los issues, regenera el SVG y hace commit solo si ha cambiado.

Para retirar un comentario, quita `aprobado` o cierra el issue. Para fijarlo arriba, ponle `destacado`. La Action crea las tres etiquetas si no existen.

## Instalación en 3 pasos

En tu repo de perfil (`tu-usuario/tu-usuario`):

**1. El formulario.** Copia [`profile-kit/.github/ISSUE_TEMPLATE/muro.yml`](profile-kit/.github/ISSUE_TEMPLATE/muro.yml) a `.github/ISSUE_TEMPLATE/muro.yml`.

**2. El workflow.** Copia [`profile-kit/.github/workflows/muro.yml`](profile-kit/.github/workflows/muro.yml) a `.github/workflows/muro.yml`. Genera una versión clara y otra oscura:

```yaml
- uses: verdux0/github-wall@v1
  with:
    theme: dark
    template: cards
    max: 5
    output: muro-dark.svg
```

**3. El README.** Pega este bloque (cambia `tu-usuario`). Va plegado: no se ve nada hasta que se despliega.

```html
<details>
  <summary>💬 Mi muro: deja tu comentario</summary>
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./muro-dark.svg" />
    <img alt="Muro de comentarios" src="./muro-light.svg" />
  </picture>
  <p><a href="https://github.com/tu-usuario/tu-usuario/issues/new?template=muro.yml">✍️ Deja tu comentario</a></p>
</details>
```

Si lo quieres siempre visible, quita `<details>` y `<summary>`. Para generar el primer SVG sin esperar a un issue, ejecuta el workflow a mano desde la pestaña **Actions** (`Run workflow`).

## Opciones

Todo se configura con `with:` en el workflow. Para cambiar algo, edita el workflow y haz commit: el muro se regenera solo.

| Entrada | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `max` | 1 a 10 | `5` | Comentarios máximos que se dibujan |
| `theme` | `default`, `light`, `dark`, `dracula`, `nord`, `github` | `default` | Tema de colores |
| `template` | `list`, `cards`, `bubbles`, `compact` | `list` | Diseño |
| `bg_color`, `text_color`, `accent`, `border_color` | hex sin `#` | los del tema | Pisan colores sueltos del tema |
| `width` | 300 a 800 | `495` | Ancho en píxeles |
| `hide_border`, `hide_avatars`, `hide_title` | `true` / `false` | `false` | Ocultan partes |
| `title` | texto | `Muro de {usuario}` | Título de la tarjeta |
| `lang` | `es`, `en` | `es` | Idioma de textos fijos y fechas |
| `sort` | `recent`, `top` | `recent` | Más nuevos primero o más 👍 primero |
| `max_chars` | 40 a 1000 | `280` | Caracteres por comentario |
| `output` | ruta | `muro.svg` | Fichero que se genera |
| `commit` | `true` / `false` | `true` | Hacer commit del SVG si cambia |
| `label_wall`, `label_show`, `label_pin` | nombre | `muro`, `aprobado`, `destacado` | Etiquetas que usa |

Salidas: `path`, `count` (comentarios dibujados) y `changed` (`true` si hubo commit).

## Plantillas y temas

| | Claro | Oscuro |
| --- | --- | --- |
| `list` | <img src="examples/list-light.svg" width="360" /> | <img src="examples/list-dark.svg" width="360" /> |
| `cards` | <img src="examples/cards-light.svg" width="360" /> | <img src="examples/cards-dark.svg" width="360" /> |
| `bubbles` | <img src="examples/bubbles-light.svg" width="360" /> | <img src="examples/bubbles-dark.svg" width="360" /> |
| `compact` | <img src="examples/compact-light.svg" width="360" /> | <img src="examples/compact-dark.svg" width="360" /> |

Más temas en [`examples/`](examples/): `default`, `dracula`, `nord` y `github`.

## Moderación

- **Nada sale sin tu aprobación**: solo se dibujan issues abiertos con `muro` + `aprobado`.
- **Bloquear a alguien**: bloquéalo desde tu cuenta (Settings → Blocked users) y no podrá abrir más issues en tus repos.
- **Oleadas de spam**: activa los límites de interacción del repo (Settings → Moderation options → Interaction limits).
- **Seguridad**: el texto se limpia (sin HTML ni Markdown), se escapa y se recorta. Los avatares se incrustan en base64, así que el SVG no carga nada externo.

## Preguntas frecuentes

**¿Por qué no se actualiza al instante?** GitHub cachea las imágenes del README unos minutos.

**¿Las empresas pueden comentar?** Siempre escribe una persona; el formulario tiene un campo opcional "Firmo en nombre de" que aparece junto a la firma.

**¿Cuesta algo?** No. En repos públicos los minutos de GitHub Actions son gratis y la Action usa el `GITHUB_TOKEN` del propio workflow.

## Desarrollo

```bash
npm ci
npm run all   # typecheck, tests, build de dist/ y ejemplos
```

`dist/` se versiona porque GitHub ejecuta la Action directamente desde ahí. El CI falla si `dist/` no coincide con el código.

## Licencia

MIT
