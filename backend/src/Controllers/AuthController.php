<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Models\AuthModel;

class AuthController extends BaseController
{
  private $authModel;

  public function __construct(AuthModel $authModel)
  {
    $this->authModel = $authModel;
  }

  public function login(Request $request, Response $response): Response
  {
    $data = $request->getParsedBody();
    $return = $this->authModel->login($data['email'], $data['password']);

    if (!$return) {
      return $this->json($response, 401, false, 'Credenciais inválidas');
    }

    $payload = [
      'success' => true,
      'message' => 'Token usuário',
      'token' => $return['token'],
      'user' => $return['user']
    ];

    $response->getBody()->write(json_encode($payload));
    return $response
      ->withStatus(200)
      ->withHeader('Content-Type', 'application/json');
  }
}
