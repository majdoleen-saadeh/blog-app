<?php

namespace App\Models;

use CodeIgniter\Model;

class PostModel extends Model
{
    protected $table            = 'posts';
    protected $primaryKey       = 'id';
    protected $allowedFields    = ['user_id', 'title', 'body', 'category', 'featured_image', 'status', 'published_at'];
    protected $useTimestamps    = true;
    //validation rules for the Post model
    protected $validationRules = [
        'title'          => 'required|min_length[3]|max_length[255]',
        'body'           => 'required|min_length[10]',
        'category'       => 'permit_empty|max_length[50]',
        'status'         => 'in_list[draft,published]',
        'featured_image' => 'permit_empty|max_length[255]',
    ];

    protected $validationMessages = [
        'title' => [
            'required'   => 'The title field is required.',
            'max_length' => 'The title cannot exceed 255 characters.'
        ],
        'status' => [
            'in_list' => 'The status must be either draft or published.'
        ]
    ];

    protected $beforeInsert = ['setDefaultValues'];

    protected function setDefaultValues(array $data)
    {
        //by default, if the status is not set, we set it to draft   
        if (!isset($data['data']['status'])) {
            $data['data']['status'] = 'draft';
        }
        // If the status is set to published and published_at is not provided, set it to the current timestamp
        if ($data['data']['status'] === 'published' && empty($data['data']['published_at'])) {
            $data['data']['published_at'] = date('Y-m-d H:i:s');
        }

        return $data;
    }
}
