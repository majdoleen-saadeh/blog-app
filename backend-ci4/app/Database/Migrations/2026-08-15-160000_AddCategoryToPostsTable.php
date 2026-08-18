<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class AddCategoryToPostsTable extends Migration
{
    public function up()
    {
        $this->forge->addColumn('posts', [
            'category' => [
                'type'       => 'VARCHAR',
                'constraint' => 50,
                'null'       => true,
                'after'      => 'body',
            ],
        ]);
    }

    public function down()
    {
        $this->forge->dropColumn('posts', 'category');
    }
}
