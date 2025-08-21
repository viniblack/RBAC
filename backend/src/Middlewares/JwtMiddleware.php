<?php

namespace App\Middlewares;

use App\Helpers\ResponseHelper;
use App\Models\AuthModel;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface;
use Psr\Http\Server\MiddlewareInterface;

class JwtMiddleware implements MiddlewareInterface
{
  private $authModel;

  public function __construct(AuthModel $authModel)
  {
    $this->authModel = $authModel;
  }

  public function process(Request $request, RequestHandlerInterface $handler): Response
  {
    $authHeader = $request->getHeaderLine('Authorization');

    if (!$authHeader || !str_starts_with($authHeader, 'Bearer')) {
      $response = new \Slim\Psr7\Response();
      return ResponseHelper::json($response, 401, false, 'Token não informado');
    }

    $token = substr($authHeader, 7);

    try {
      $userData = $this->authModel->validateToken($token);
      $request = $request->withAttribute('user', $userData);
    } catch (\Exception $e) {
      $response = new \Slim\Psr7\Response();
      return ResponseHelper::json($response, 401, false, 'Token inválido', $e->getMessage());
    }

    return $handler->handle($request);
  }
}
