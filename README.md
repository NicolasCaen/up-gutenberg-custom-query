# UP Gutenberg Custom Query

Etend le bloc natif Gutenberg `core/query` pour lui ajouter des **arguments de requête personnalisés** (JSON ou « tableau PHP » collé) via le panneau latéral. Les arguments sont fusionnés au rendu pour remplacer ceux générés par le bloc.

## Installation
- Copier le dossier `up-gutenberg-custom-query/` dans `wp-content/plugins/`.
- Activer l’extension depuis `Extensions > Extensions installées`.

## Utilisation
1. Insérer un bloc `Requête` (Query Loop) dans l’éditeur.
2. Ouvrir le panneau latéral (Inspector Controls) du bloc.
3. Activer « Activer des arguments personnalisés ».
4. Renseigner les arguments dans la zone de texte en **JSON** ou en **syntaxe de tableau PHP** courante. Au rendu, l’extension va décoder et appliquer ces arguments.

### Exemples
- JSON:
```json
{
  "post_type": "product",
  "post__in": [1, 2, 3],
  "posts_per_page": 3,
  "orderby": "date",
  "order": "DESC"
}
```

- Tableau PHP (coller simplement, conversion best-effort):
```php
array(
  'post_type' => 'post',
  'category_name' => 'news',
  'posts_per_page' => 5,
)
```

- Syntaxe courte type JS/PHP (sera tentée):
```php
[ 'post_type' => 'post', 'tag__in' => [11, 22], 'ignore_sticky_posts' => true ]
```

## Remarques
- La conversion de « tableau PHP » vers JSON est **best‑effort**: elle couvre les cas simples (`array(...)`, `[...]`, guillemets simples, `=>`, booléens/nul). Si l’entrée ne peut pas être décodée, elle est ignorée (aucune erreur fatale).
- Un whitelist de clés WP_Query communes est appliqué par défaut. Les clés autorisées incluent notamment: `post_type`, `posts_per_page`, `orderby`, `order`, `tax_query`, `meta_query`, etc.
- Les arguments personnalisés **écrasent** ceux du bloc générés par `core/query` (via `array_replace_recursive`).

## Dépendances
- WordPress ≥ 6.0

## Support
En cas de besoin, indiquez le contenu que vous avez saisi et le rendu attendu afin de faciliter le diagnostic.
