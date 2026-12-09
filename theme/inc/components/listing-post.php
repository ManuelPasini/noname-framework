<?php

return [
    'label' => 'Listing post',
    'fields' => [
        \Carbon_Fields\Field::make('text', 'title', 'Titolo sezione')
            ->set_default_value('Ultimi articoli'),
        \Carbon_Fields\Field::make('select', 'limit', 'Numero di post')
            ->add_options([3 => '3', 6 => '6', 9 => '9', 12 => '12'])
            ->set_default_value('6'),
    ],
    'normalize' => static function (array $data): array {
        $limit = (int) ($data['limit'] ?? 6);
        $query = new \WP_Query([
            'post_type' => 'post',
            'post_status' => 'publish',
            'posts_per_page' => in_array($limit, [3, 6, 9, 12], true) ? $limit : 6,
            'orderby' => ['date' => 'DESC', 'ID' => 'DESC'],
            'ignore_sticky_posts' => true,
            'has_password' => false,
            'no_found_rows' => true,
        ]);

        $posts = [];
        foreach ($query->posts as $post) {
            $image_id = (int) get_post_thumbnail_id($post);
            $posts[] = [
                'title' => get_the_title($post),
                'url' => esc_url(get_permalink($post)),
                'excerpt' => wp_trim_words(wp_strip_all_tags(get_the_excerpt($post)), 24),
                'date' => get_the_date('', $post),
                'datetime' => get_the_date('c', $post),
                'image' => [
                    'src' => $image_id ? (wp_get_attachment_image_url($image_id, 'large') ?: '') : '',
                    'alt' => $image_id ? (string) get_post_meta($image_id, '_wp_attachment_image_alt', true) : '',
                ],
            ];
        }

        return [
            'title' => (string) ($data['title'] ?? ''),
            'posts' => $posts,
        ];
    },
];
