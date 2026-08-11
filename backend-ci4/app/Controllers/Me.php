<?php

namespace App\Controllers;

use App\Models\UserProfileModel;

class Me extends BaseController
{
    // Get the authenticated user's profile
    public function index()
    {
        $userId = $this->getUserIdFromToken();
        $profileModel = new UserProfileModel();

        $profile = $profileModel->where('user_id', $userId)->first();

        if (!$profile) {
            return $this->sendError('Profile not found.', 404);
        }

        $usersProvider = auth()->getProvider();
        $user = $usersProvider->findById($userId);

        $data = [
            'user_id'           => $profile['user_id'],
            'username'          => $user->username ?? null,
            'email'             => $user->email ?? null, //email just for the user who owns the profile, not for public
            'display_name'      => $profile['display_name'],
            'bio'               => $profile['bio'],
            'profile_image_url' => base_url('uploads/profiles/' . $profile['profile_image']), // رابط مطلق للموبايل
            'created_at'        => $profile['created_at']
        ];

        return $this->sendResponse($data, 'Profile retrieved successfully.');
    }
    //update profile
    public function update()
    {
        $userId = $this->getUserIdFromToken();
        $profileModel = new UserProfileModel();
        $profile = $profileModel->where('user_id', $userId)->first();

        if (!$profile) {
            return $this->sendError('Profile not found.', 404);
        }

        // Validation rules for updating profile
        $rules = [
            'display_name' => 'permit_empty|min_length[3]|max_length[100]',
            'bio'          => 'permit_empty|max_length[500]'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $displayName = $this->request->getPost('display_name');
        $bio         = $this->request->getPost('bio');

        $data = [];
        // Only update fields if they are provided
        if ($displayName !== null && $displayName !== '') {
            $data['display_name'] = $displayName;
        }
        //empty bio is allowed, so we check for null to avoid overwriting with an empty string
        if ($bio !== null) {
            $data['bio'] = $bio;
        }

        if (!empty($data)) {
            $profileModel->update($profile['id'], $data);
        }

        return $this->sendResponse($data, 'Profile updated successfully.');
    }
    //upload avatar
    public function uploadAvatar()
    {
        $userId = $this->getUserIdFromToken();
        $profileModel = new UserProfileModel();
        $profile = $profileModel->where('user_id', $userId)->first();

        if (!$profile) {
            return $this->sendError('Profile not found.', 404);
        }

        //register validation rules for the avatar upload
        $rules = [
            'avatar' => 'uploaded[avatar]|is_image[avatar]|mime_in[avatar,image/jpg,image/jpeg,image/png,image/webp]|max_size[avatar,2048]'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $file = $this->request->getFile('avatar');

        if ($file->isValid() && !$file->hasMoved()) {
            // Generate a random name for the uploaded file to avoid conflicts
            $newName = $file->getRandomName();
            //save the file to the uploads/profiles directory
            $file->move(FCPATH . 'uploads/profiles', $newName);
            //delete the old image if it's not the default one
            $oldImage = $profile['profile_image'];
            if ($oldImage !== 'default.jpg' && file_exists(FCPATH . 'uploads/profiles/' . $oldImage)) {
                unlink(FCPATH . 'uploads/profiles/' . $oldImage);
            }
            //update the profile record with the new image name
            $profileModel->update($profile['id'], ['profile_image' => $newName]);

            return $this->sendResponse([
                'profile_image_url' => base_url('uploads/profiles/' . $newName)
            ], 'Profile image updated successfully.');
        }

        return $this->sendError('Failed to upload image.', 500);
    }
    //change password
    public function changePassword()
    {
        $userId = $this->getUserIdFromToken();

        $rules = [
            'current_password'      => 'required',
            'new_password'          => 'required|min_length[8]',
            'password_confirmation' => 'required|matches[new_password]'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }
        //check if the current password is correct
        $currentPassword = $this->request->getVar('current_password');
        $newPassword     = $this->request->getVar('new_password');

        $usersProvider = auth()->getProvider();
        $user = $usersProvider->findById($userId);
        //check if the current password is correct
        $credentials = ['email' => $user->email, 'password' => $currentPassword];
        $loginResult = auth()->getAuthenticator('session')->check($credentials);

        if (!$loginResult->isOK()) {
            return $this->sendError('Incorrect current password.', 403);
        }
        //update the password
        $user->fill(['password' => $newPassword]);
        $usersProvider->save($user);

        return $this->sendResponse([], 'Password changed successfully.');
    }
}
