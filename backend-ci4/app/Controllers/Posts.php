<?php

namespace App\Controllers;

use App\Models\PostModel;

class Posts extends BaseController
{
    //list all posts (public)
    public function index()
    {
        $model = new PostModel();
        $model->select('posts.*, user_profiles.display_name as author_name')
            ->join('user_profiles', 'user_profiles.user_id = posts.user_id', 'left');
        $search = $this->request->getGet('q');
        $category = $this->request->getGet('category');
        // Only show published posts for public access
        $model->where('status', 'published');
        // If a category is provided, filter posts by it
        if (!empty($category)) {
            $model->where('category', $category);
        }
        // If a search query is provided, filter the posts by title or body
        if (!empty($search)) {
            $model->groupStart()
                ->like('title', $search)
                ->orLike('body', $search)
                ->groupEnd();
        }

        $perPage = 10;
        $posts = $model->orderBy('created_at', 'DESC')->paginate($perPage);
        $pager = $model->pager;
        //prepare the featured image URLs for each post
        foreach ($posts as &$post) {
            if (!empty($post['featured_image'])) {
                $post['featured_image_url'] = base_url('uploads/posts/' . $post['featured_image']);
            }
        }
        unset($post);

        // نضيف عدد اللايكات + is_voted + is_saved لكل بوست بالقائمة
        $this->attachVoteAndSaveMeta($posts);

        // Return the paginated response with meta and links
        return $this->response->setStatusCode(200)->setJSON([
            'success' => true,
            'data'    => $posts,
            'meta'    => [
                'current_page' => $pager->getCurrentPage(),
                'per_page'     => $pager->getPerPage(),
                'total'        => $pager->getTotal(),
                'last_page'    => $pager->getPageCount(),
            ],
            'links'   => [
                'next'     => $pager->getNextPageURI(),
                'previous' => $pager->getPreviousPageURI()
            ]
        ]);
    }
    //post details (public)
    public function show(int $id)
    {
        $model = new PostModel();
        $post = $model->find($id);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }
        // Check if the post is a draft and if the requester is the owner
        if ($post['status'] === 'draft') {
            $userId = $this->getUserIdFromToken();
            if ($post['user_id'] != $userId) {
                return $this->sendError('You do not have permission to view this draft.', 403);
            }
        }

        if (!empty($post['featured_image'])) {
            $post['featured_image_url'] = base_url('uploads/posts/' . $post['featured_image']);
        }

        // نضيف عدد اللايكات + is_voted + is_saved لهاد البوست الواحد
        // (الميثود بتشتغل على array، فبنغلفه بمصفوفة مؤقتة ثم نرجعه لعنصر واحد)
        $postsWrapper = [$post];
        $this->attachVoteAndSaveMeta($postsWrapper);
        $post = $postsWrapper[0];

        return $this->sendResponse($post, 'Post retrieved successfully.');
    }
    //create post (owner only)
    public function create()
    {
        $rules = [
            'title'    => 'required|min_length[3]|max_length[255]',
            'body'     => 'required|min_length[10]',
            'category' => 'permit_empty|max_length[50]',
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $model = new PostModel();
        // Set default status to 'draft' if not provided
        $status = $this->request->getPost('status');
        if (empty($status)) {
            $status = 'draft';
        }

        $data = [
            'user_id'  => $this->getUserIdFromToken(),
            'title'    => $this->request->getPost('title'),
            'body'     => $this->request->getPost('body'),
            'category' => $this->request->getPost('category'),
            'status'   => $status
        ];

        // نتحقق من الصورة يدويًا وبس إذا كانت موجودة فعليًا بالطلب
        // (استخدام قاعدة is_image[] من validate() عندها bug معروف بـ CI4
        // بيرمي خطأ فادح إذا حقل الملف مش موجود إطلاقًا بالطلب)
        $file = $this->request->getFile('featured_image');
        $featuredImageUrl = null;

        if ($file && $file->isValid() && !$file->hasMoved()) {
            if (!in_array($file->getMimeType(), ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'])) {
                return $this->sendError('Featured image must be a valid image file.', 422);
            }
            if ($file->getSize() > 2048 * 1024) {
                return $this->sendError('Featured image must not exceed 2MB.', 422);
            }

            $newName = $file->getRandomName();
            $file->move(FCPATH . 'uploads/posts', $newName);
            $data['featured_image'] = $newName;
            $featuredImageUrl = base_url('uploads/posts/' . $newName);
        }

        $insertId = $model->insert($data);

        if (!$insertId) {
            // If the insert fails, return an error response with the model's errors
            return $this->sendError('Failed to save the post. ' . json_encode($model->errors()), 500);
        }

        $responseData = [
            'id'       => $insertId,
            'title'    => $data['title'],
            'category' => $data['category'],
            'status'   => $data['status']
        ];

        if ($featuredImageUrl) {
            $responseData['featured_image_url'] = $featuredImageUrl;
        }

        return $this->sendResponse($responseData, 'Post created successfully.', 201);
    }
    //edit post (owner only)
    public function update(int $id)
    {
        $model = new PostModel();
        $post = $model->find($id);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        if ($post['user_id'] != $this->getUserIdFromToken()) {
            return $this->sendError('You are not authorized to update this post.', 403);
        }

        $rules = [
            'title'    => 'permit_empty|min_length[3]|max_length[255]',
            'body'     => 'permit_empty|min_length[10]',
            'category' => 'permit_empty|max_length[50]',
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $data = [];
        if ($this->request->getPost('title'))    $data['title']    = $this->request->getPost('title');
        if ($this->request->getPost('body'))     $data['body']     = $this->request->getPost('body');
        if ($this->request->getPost('category')) $data['category'] = $this->request->getPost('category');
        if ($this->request->getPost('status'))   $data['status']   = $this->request->getPost('status');

        $file = $this->request->getFile('featured_image');
        if ($file && $file->isValid() && !$file->hasMoved()) {
            if (!in_array($file->getMimeType(), ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'])) {
                return $this->sendError('Featured image must be a valid image file.', 422);
            }
            if ($file->getSize() > 2048 * 1024) {
                return $this->sendError('Featured image must not exceed 2MB.', 422);
            }

            $newName = $file->getRandomName();
            $file->move(FCPATH . 'uploads/posts', $newName);
            $data['featured_image'] = $newName;
            //delete the old featured image if it exists
            if (file_exists(FCPATH . 'uploads/posts/' . $post['featured_image'])) {
                unlink(FCPATH . 'uploads/posts/' . $post['featured_image']);
            }
        }

        if (!empty($data)) {
            $model->update($id, $data);
        }

        return $this->sendResponse(['id' => $id], 'Post updated successfully.');
    }
    //delete post (owner only)
    public function delete(int $id)
    {
        $model = new PostModel();
        $post = $model->find($id);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        if ($post['user_id'] != $this->getUserIdFromToken()) {
            return $this->sendError('You are not authorized to delete this post.', 403);
        }
        //delete the featured image if it exists
        if (!empty($post['featured_image']) && file_exists(FCPATH . 'uploads/posts/' . $post['featured_image'])) {
            unlink(FCPATH . 'uploads/posts/' . $post['featured_image']);
        }

        $model->delete($id);
        return $this->sendResponse([], 'Post deleted successfully.');
    }
    //get my posts (token required)
    public function myPosts()
    {
        $model = new PostModel();
        $userId = $this->getUserIdFromToken();
        $status = $this->request->getGet('status'); // Optional: filter by status (draft or published)

        $model->where('user_id', $userId);

        if ($status === 'draft' || $status === 'published') {
            $model->where('status', $status);
        }

        $posts = $model->orderBy('created_at', 'DESC')->findAll();

        foreach ($posts as &$post) {
            if (!empty($post['featured_image'])) {
                $post['featured_image_url'] = base_url('uploads/posts/' . $post['featured_image']);
            }
        }
        unset($post);

        $this->attachVoteAndSaveMeta($posts);

        return $this->sendResponse($posts, 'My posts retrieved successfully.');
    }
    //get user posts by id (public)
    public function getUserPosts(int $userId)
    {
        $model = new PostModel();
        //get all published posts for the given user
        $posts = $model->where('user_id', $userId)
            ->where('status', 'published')
            ->orderBy('created_at', 'DESC')
            ->findAll();

        foreach ($posts as &$post) {
            if (!empty($post['featured_image'])) {
                $post['featured_image_url'] = base_url('uploads/posts/' . $post['featured_image']);
            }
        }
        unset($post);

        $this->attachVoteAndSaveMeta($posts);

        return $this->sendResponse($posts, 'User posts retrieved successfully.');
    }

    private function attachVoteAndSaveMeta(array &$posts)
    {
        if (empty($posts)) {
            return;
        }

        $postIds = array_column($posts, 'id');
        $userId = $this->getUserIdFromToken();
        $db = \Config\Database::connect();
        $voteCounts = $db->table('votes')
            ->select('post_id, COUNT(*) as votes_count')
            ->whereIn('post_id', $postIds)
            ->groupBy('post_id')
            ->get()
            ->getResultArray();

        $voteCountsMap = array_column($voteCounts, 'votes_count', 'post_id');

        $votedPostIds = [];
        $savedPostIds = [];

        if ($userId) {
            $votedRows = $db->table('votes')
                ->select('post_id')
                ->where('user_id', $userId)
                ->whereIn('post_id', $postIds)
                ->get()
                ->getResultArray();
            $votedPostIds = array_column($votedRows, 'post_id');

            $savedRows = $db->table('saved_posts')
                ->select('post_id')
                ->where('user_id', $userId)
                ->whereIn('post_id', $postIds)
                ->get()
                ->getResultArray();
            $savedPostIds = array_column($savedRows, 'post_id');
        }

        foreach ($posts as &$post) {
            $post['votes_count'] = (int) ($voteCountsMap[$post['id']] ?? 0);
            $post['is_voted']    = in_array($post['id'], $votedPostIds);
            $post['is_saved']    = in_array($post['id'], $savedPostIds);
        }
        unset($post);
    }
}
