<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use CodeIgniter\Shield\Entities\User;
use App\Models\UserProfileModel;
use App\Models\PostModel;
use App\Models\CommentModel;

class DummyDataSeeder extends Seeder
{
    public function run()
    {
        $usersProvider = auth()->getProvider(); // Get the user provider from Shield to create users dummy data.

        $profileModel = new UserProfileModel();
        $postModel    = new PostModel();
        $commentModel = new CommentModel();

        $userIds = [];
        $postIds = [];

        for ($i = 1; $i <= 5; $i++) {

            $user = new User([
                'username' => "user{$i}",
                'email'    => "user{$i}@gmail.com",
                'password' => '12345678',
            ]);
            $usersProvider->save($user); //save user in db

            $userId = $usersProvider->getInsertID(); //save user id in the db
            $userIds[] = $userId; // add the id into the array of user ids for later use

            $profileModel->insert([
                'user_id'       => $userId,
                'display_name'  => "Test User {$i}",
                'bio'           => "test bio for user {$i}. This is a dummy profile created for testing purposes.",
                'profile_image' => 'uploads/profiles/default.jpg'
            ]);
        }

        for ($i = 1; $i <= 20; $i++) {
            $randomUserId = $userIds[array_rand($userIds)]; //randomly select a user id from the array of user ids to assign to the post
            $status = ($i % 4 == 0) ? 'draft' : 'published';
            //every 4th post is a draft, the rest are published

            $postModel->insert([
                'user_id'        => $randomUserId,
                'title'          => "Post {$i}",
                'body'           => "This is the content of post number {$i}. We are testing the display of text in the Kotlin application.",
                'featured_image' => null,
                'status'         => $status,
                'published_at'   => ($status === 'published') ? date('Y-m-d H:i:s') : null
                //if the post is published, set the published_at date to now, otherwise set it to null
            ]);

            $postIds[] = $postModel->getInsertID();
        }

        for ($i = 1; $i <= 30; $i++) {
            $randomUserId = $userIds[array_rand($userIds)];
            $randomPostId = $postIds[array_rand($postIds)];

            $commentModel->insert([
                'user_id' => $randomUserId,
                'post_id' => $randomPostId,
                'body'    => "This is a dummy comment number {$i} on this beautiful post!"
            ]);
        }
    }
}
