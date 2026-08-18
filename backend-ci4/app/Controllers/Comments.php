<?php

namespace App\Controllers;

use App\Models\CommentModel;
use App\Models\PostModel;

class Comments extends BaseController
{
    //list comments for a post (public)
    public function index(int $postId)
    {
        $postModel = new PostModel();
        $post = $postModel->find($postId);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        $db = \Config\Database::connect();
        $comments = $db->table('comments')
            ->select('comments.id, comments.post_id, comments.user_id, comments.body, comments.created_at, user_profiles.display_name, user_profiles.profile_image')
            ->join('user_profiles', 'user_profiles.user_id = comments.user_id', 'left')
            ->where('comments.post_id', $postId)
            ->orderBy('comments.created_at', 'ASC')
            ->get()
            ->getResultArray();

        foreach ($comments as &$comment) {
            $comment['display_name'] = $comment['display_name'] ?? 'Unknown User';
            $comment['profile_image_url'] = !empty($comment['profile_image'])
                ? base_url('uploads/profiles/' . $comment['profile_image'])
                : base_url('uploads/profiles/default.jpg');
            unset($comment['profile_image']);
        }

        return $this->sendResponse($comments, 'Comments retrieved successfully.');
    }

    //create comment (authenticated users only)
    public function create(int $postId)
    {
        $userId = $this->getUserIdFromToken();
        $postModel = new PostModel();
        $post = $postModel->find($postId);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }
        // Check if the post is published before allowing comments
        if ($post['status'] !== 'published') {
            return $this->sendError('You can only comment on published posts.', 403);
        }
        //rule to ensure the comment body is not empty or only spaces
        $body = trim($this->request->getPost('body'));
        if (empty($body)) {
            return $this->sendValidationError(['body' => ['The comment body cannot be empty or contain only spaces.']]);
        }

        $model = new CommentModel();
        $data = [
            'post_id' => $postId,
            'user_id' => $userId,
            'body'    => $body
        ];

        $model->insert($data);
        $insertId = $model->getInsertID();

        $responseData = [
            'id'      => $insertId,
            'post_id' => $postId,
            'body'    => $data['body']
        ];

        return $this->sendResponse($responseData, 'Comment added successfully.', 201);
    }

    //delete comment (owner only)
    public function delete(int $id)
    {
        $model = new CommentModel();
        $comment = $model->find($id);
        $userId = $this->getUserIdFromToken();

        if (!$comment) {
            return $this->sendError('Comment not found.', 404);
        }
        // Check if the authenticated user is the owner of the comment
        if ($comment['user_id'] != $userId) {
            return $this->sendError('You are not authorized to delete this comment.', 403);
        }

        $model->delete($id);

        return $this->sendResponse([], 'Comment deleted successfully.');
    }
}
