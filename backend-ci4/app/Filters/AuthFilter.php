<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Config\Services;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $authHeader = $request->getHeaderLine('Authorization');
        $token = null;

        //extract the token from the Authorization header
        if (!empty($authHeader) && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $token = $matches[1];
        }
        // If the token is not provided, return an error response
        if (empty($token)) {
            return Services::response()->setJSON([
                'success' => false,
                'message' => 'Access denied. No token provided.'
            ])->setStatusCode(ResponseInterface::HTTP_UNAUTHORIZED);
        }
        // Validate the token
        try {
            $key = getenv('JWT_SECRET');
            // Decode the token to verify its validity
            JWT::decode($token, new Key($key, 'HS256'));
        } catch (\Exception $ex) {

            return Services::response()->setJSON([
                'success' => false,
                'message' => 'Access denied. Invalid or expired token.'
            ])->setStatusCode(ResponseInterface::HTTP_UNAUTHORIZED);
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null) {}
}
