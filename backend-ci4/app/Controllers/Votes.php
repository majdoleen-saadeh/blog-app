<?php

namespace App\Controllers;

use App\Models\VoteModel;
use App\Models\PostModel;

class Votes extends BaseController
{
    public function count(int $postId)
    {
        $postModel = new PostModel();
        $post = $postModel->find($postId);

        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        $model = new VoteModel();
        $votesCount = $model->where('post_id', $postId)->countAllResults();

        $userId = $this->getUserIdFromToken();
        $isVoted = false;
        if ($userId) {
            $isVoted = (bool) $model->where(['post_id' => $postId, 'user_id' => $userId])->first();
        }

        return $this->sendResponse([
            'post_id'     => $postId,
            'votes_count' => $votesCount,
            'is_voted'    => $isVoted,
        ], 'Votes retrieved successfully.');
    }

    public function toggle(int $postId)
    {
        $userId = $this->getUserIdFromToken();
        if (!$userId) {
            return $this->sendError('Unauthorized.', 401);
        }

        $postModel = new PostModel();
        $post = $postModel->find($postId);
        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        $model = new VoteModel();
        $existingVote = $model->where(['post_id' => $postId, 'user_id' => $userId])->first();

        if ($existingVote) {

            $model->delete($existingVote['id']);
            $isVoted = false;
        } else {

            $model->insert(['post_id' => $postId, 'user_id' => $userId]);
            $isVoted = true;
        }

        $votesCount = $model->where('post_id', $postId)->countAllResults();

        return $this->sendResponse([
            'post_id'     => $postId,
            'votes_count' => $votesCount,
            'is_voted'    => $isVoted,
        ], $isVoted ? 'Post liked.' : 'Post unliked.');
    }
}
