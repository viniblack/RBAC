<?php

namespace App\Middlewares;

use App\Helpers\ResponseHelper;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface;
use Psr\Http\Server\MiddlewareInterface;

class RoleMiddleware implements MiddlewareInterface
{
  private array $allowedRoles;

  public function __construct(array $allowedRoles)
  {
    $this->allowedRoles = $allowedRoles;
  }

  public function process(Request $request, RequestHandlerInterface $handler): Response
  {
    $user = $request->getAttribute('user');

    if (!$user || !in_array($user['role_name'], $this->allowedRoles)) {
      $response = new \Slim\Psr7\Response();
      return ResponseHelper::json($response, 403, false, 'Acesso negado');
    }

    return $handler->handle($request);
  }
}
