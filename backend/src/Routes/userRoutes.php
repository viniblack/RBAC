<?php

use Slim\App;
use App\Config\Database;
use App\Models\UserModel;
use App\Models\AuthModel;
use App\Models\RoleModel;
use App\Controllers\UserController;
use App\Controllers\AuthController;
use App\Controllers\RoleController;
use App\Middlewares\JwtMiddleware;
use App\Middlewares\RoleMiddleware;

return function (App $app) {
    $userModel = new UserModel(Database::getConnection());
    $roleModel = new RoleModel(Database::getConnection());
    $authModel = new AuthModel($userModel, $_ENV['JWT_SECRET']);

    $userController = new UserController($userModel);
    $roleController = new RoleController($roleModel);
    $authController = new AuthController($authModel);

    $jwtMiddleware = new JwtMiddleware($authModel);

    $app->get('/', function ($request, $response) {
        $response->getBody()->write(json_encode([
            'status' => 'API está funcionando'
        ]));
        return $response;
    });

    $app->post('/login', [$authController, 'login']);

    $app->group('/', function ($group) use ($userController, $roleController) {

        $group->get('users', [$userController, 'listAll'])
            ->add(new RoleMiddleware(['admin', 'operator', 'viewer']));

        $group->get('users/{id}', [$userController, 'findOne'])
            ->add(new RoleMiddleware(['admin', 'operator', 'viewer']));

        $group->post('users', [$userController, 'create'])
            ->add(new RoleMiddleware(['admin', 'operator']));

        $group->put('users/{id}', [$userController, 'update'])
            ->add(new RoleMiddleware(['admin', 'operator']));

        $group->patch('users/{id}/role', [$userController, 'updateRole'])
            ->add(new RoleMiddleware(['admin', 'operator']));

        $group->delete('users/{id}', [$userController, 'delete'])
            ->add(new RoleMiddleware(['admin', 'operator']));

        $group->get('roles', [$roleController, 'listAll'])
            ->add(new RoleMiddleware(['admin', 'operator', 'viewer']));
    })->add($jwtMiddleware);
};
