<?php

namespace App\Controllers;

use CodeIgniter\Shield\Entities\User;
use App\Models\UserProfileModel;
use Firebase\JWT\JWT;

class Users extends BaseController
{
    public function index()
    {
        $profileModel = new \App\Models\UserProfileModel();
        $profiles = $profileModel->findAll();

        foreach ($profiles as &$profile) {
            if (!empty($profile['profile_image'])) {
                $profile['profile_image_url'] = base_url('uploads/profiles/' . $profile['profile_image']);
            }
        }

        return $this->sendResponse($profiles, 'All users retrieved successfully.');
    }
    //login, register, forgot password, reset password, logout, public profile
    public function processLogin()
    {
        log_message('info', 'Processing login request...');
        $rules = [
            'email'    => 'required|valid_email',
            'password' => 'required'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $email      = $this->request->getVar('email');
        $password   = $this->request->getVar('password');
        // For mobile apps, we can accept an optional device name for token identification
        $deviceName = $this->request->getVar('device_name') ?? 'mobile_app';

        $credentials = [
            'email'    => $email,
            'password' => $password
        ];

        $loginResult = auth()->getAuthenticator('session')->check($credentials);

        if (!$loginResult->isOK()) {
            return $this->sendError('Invalid email or password.', 401);
        }

        $usersProvider = auth()->getProvider();
        $user = $usersProvider->findByCredentials(['email' => $email]);

        // Generate JWT token for mobile apps
        $key = getenv('JWT_SECRET');
        $iat = time();
        $exp = $iat + (86400 * 30); // Token valid for 30 days
        $payload = [
            'iat'     => $iat,
            'exp'     => $exp,
            'user_id' => $user->id
        ];

        $token = JWT::encode($payload, $key, 'HS256');

        return $this->sendResponse([
            'token'   => $token,
            'user_id' => $user->id
        ], 'Login successful.');
    }
    //register 
    public function processRegister()
    {
        $rules = [
            'name'                  => 'required|min_length[3]|max_length[100]',
            'email'                 => 'required|valid_email|is_unique[auth_identities.secret]',
            'password'              => 'required|min_length[8]',
            'password_confirmation' => 'required|matches[password]'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $name     = $this->request->getVar('name');
        $email    = $this->request->getVar('email');
        $password = $this->request->getVar('password');

        // Custom Password Validation
        $customErrors = [];
        if (strtolower($password) === strtoupper($password)) {
            $customErrors['password'][] = 'Password must contain at least one letter.';
        }
        if (!preg_match('/[0-9]/', $password)) {
            $customErrors['password'][] = 'Password must contain at least one number.';
        }
        if (ctype_alnum($password)) {
            $customErrors['password'][] = 'Password must contain at least one symbol (@, #, $).';
        }

        if (!empty($customErrors)) {
            return $this->sendValidationError($customErrors);
        }

        $user = new User([
            'username' => $name,
            'email'    => $email,
            'password' => $password
        ]);

        $usersProvider = auth()->getProvider();

        if ($usersProvider->save($user)) {
            $newUserId = $usersProvider->getInsertID();

            $profileModel = new UserProfileModel();
            $profileModel->insert([
                'user_id'       => $newUserId,
                'display_name'  => $name,
                'profile_image' => 'default.jpg' //default profile image 
            ]);

            return $this->sendResponse([
                'user_id' => $newUserId,
                'name'    => $name
            ], 'Account created successfully.', 201);
        }

        return $this->sendError('An error occurred during registration, please try again.', 500);
    }

    //forgot password

    public function forgotPassword()
    {
        $rules = [
            'email' => 'required|valid_email'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $email = $this->request->getPost('email');
        $usersProvider = auth()->getProvider();
        $user = $usersProvider->findByCredentials(['email' => $email]);

        // security note: we don't reveal whether the email exists or not to prevent user enumeration
        if (!$user) {
            return $this->sendResponse([], 'If your email is registered, you will receive a reset token shortly.');
        }

        return $this->sendResponse([
            'test_note' => ' Use 5555 '
        ], 'If your email is registered, you will receive a reset token shortly.');
    }

    //reset password

    public function processResetPassword()
    {
        $rules = [
            'email'                 => 'required|valid_email',
            'token'                 => 'required',
            'new_password'          => 'required|min_length[8]',
            'password_confirmation' => 'required|matches[new_password]'
        ];

        if (!$this->validate($rules)) {
            return $this->sendValidationError($this->validator->getErrors());
        }

        $email       = $this->request->getPost('email');
        $token       = $this->request->getPost('token');
        $newPassword = $this->request->getPost('new_password');
        //mocking token validation for demonstration purposes. In a real application, you would verify the token against a database or cache.
        if ($token !== '5555') {
            return $this->sendError('Invalid or expired reset token.', 400);
        }

        $usersProvider = auth()->getProvider();
        $user = $usersProvider->findByCredentials(['email' => $email]);

        if (!$user) {
            return $this->sendError('User not found.', 404);
        }

        //save the new password
        $user->fill(['password' => $newPassword]);
        $usersProvider->save($user);

        return $this->sendResponse([], 'Password has been reset successfully. You can now login.');
    }
    //logout
    public function logout()
    {
        // Invalidate the JWT token on the client side. For server-side invalidation, you would typically maintain a blacklist of tokens or use a short expiration time.   
        return $this->sendResponse([], 'Logged out successfully.');
    }

    public function show($id)
    {
        $profileModel = new UserProfileModel();
        $profile = $profileModel->where('user_id', $id)->first();

        if (!$profile) {
            return $this->sendError('User not found.', 404);
        }

        $data = [
            'user_id'           => $profile['user_id'],
            'display_name'      => $profile['display_name'],
            'bio'               => $profile['bio'],
            'profile_image_url' => base_url('uploads/profiles/' . $profile['profile_image']),
            'created_at'        => $profile['created_at']
        ];

        return $this->sendResponse($data, 'User profile retrieved successfully.');
    }
}
