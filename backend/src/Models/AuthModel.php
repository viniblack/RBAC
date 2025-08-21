<?php

namespace App\Models;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthModel
{
  private $userModel;
  private $jwtSecret;

  public function __construct(UserModel $userModel, string $jwtSecret)
  {
    $this->userModel = $userModel;
    $this->jwtSecret = $jwtSecret;
  }

  public function login(string $email, string $password): ?array
  {
    $user = $this->userModel->findByEmail($email);

    if (!$user || !password_verify($password, $user['password'])) {
      return null;
    }

    $payload = [
      'sub' => $user['id'],
      'email' => $user['email'],
      'role' => $user['role_name'],
      'iat' => time(),
      'exp' => time() + 3600 * 3,
    ];

    $token = JWT::encode($payload, $this->jwtSecret, 'HS256');

    return [
      'token' => $token,
      'user' => [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'phone' => $user['phone'],
        'role_id' => $user['role_id'],
        'role' => $user['role_name'],
      ]
    ];
  }

  public function validateToken(string $token): array
  {
    $decoded = (array) JWT::decode($token, new Key($this->jwtSecret, 'HS256'));

    $user = $this->userModel->findById($decoded['sub']);

    if (!$user) {
      throw new \Exception('Usuário não encontrado');
    }

    return [
      'id' => $user['id'],
      'email' => $user['email'],
      'role_name' => $user['role_name'],
    ];
  }
}
