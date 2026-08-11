<?php

namespace App\Models;

use CodeIgniter\Model;

class UserProfileModel extends Model
{
    protected $table            = 'user_profiles';
    protected $primaryKey       = 'id';
    protected $allowedFields    = ['user_id', 'display_name', 'bio', 'profile_image'];
    protected $useTimestamps    = true;
    //validation rules for the UserProfile model
    protected $validationRules = [
        'display_name'  => 'required|min_length[3]|max_length[100]',
        'bio'           => 'permit_empty|max_length[500]',
        'profile_image' => 'permit_empty|max_length[255]'
    ];

    protected $validationMessages = [
        'display_name' => [
            'required'   => 'The display name is required.',
            'max_length' => 'The display name cannot exceed 100 characters.'
        ]
    ];
}
