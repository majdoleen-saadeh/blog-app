<?php

namespace App\Models;

use CodeIgniter\Model;

class SavedPostModel extends Model
{
    protected $table            = 'saved_posts';
    protected $primaryKey       = 'id';
    protected $allowedFields    = ['user_id', 'post_id'];
    protected $useTimestamps    = true;
    protected $updatedField     = '';
}
