<?php

namespace App\Models;

use PDO;

class UserModel
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function all(int $limit = 10, int $offset = 0, string $orderBy = 'id', string $direction = 'ASC')
    {
        $allowedColumns = ['id', 'deleted_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($orderBy, $allowedColumns)) {
            $orderBy = 'id';
        }
        $direction = strtoupper($direction);
        if (!in_array($direction, $allowedDirections)) {
            $direction = 'ASC';
        }

        $stmt = $this->db->prepare(
            "SELECT
            users.id, users.name, users.email, users.phone, users.role_id, roles.role_name, users.deleted_at
            FROM users
            INNER JOIN roles ON users.role_id = roles.id
            ORDER BY $orderBy $direction
            LIMIT :limit OFFSET :offset"
        );

        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);

        $stmt->execute();

        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $users ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            "SELECT
            users.id, users.name, users.email, users.phone, users.role_id, roles.role_name, users.deleted_at
            FROM users
            INNER JOIN roles ON users.role_id = roles.id
            WHERE users.id = :id
            "
        );
        $stmt->execute([':id' => $id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        return $user ?: null;
    }

    public function findByEmail(string $email)
    {
        $stmt = $this->db->prepare(
            "SELECT
            users.id, users.name, users.password, users.email, users.phone, users.role_id, roles.role_name, users.deleted_at
            FROM users
            INNER JOIN roles ON users.role_id = roles.id
            WHERE users.email = :email
            "
        );
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        return $user ?: null;
    }

    public function searchUsers(string $search, int $limit = 10, int $offset = 0, string $orderBy = 'id', string $direction = 'ASC', ?int $roleId = null)
    {
        $allowedColumns = ['id', 'deleted_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($orderBy, $allowedColumns)) {
            $orderBy = 'id';
        }
        $direction = strtoupper($direction);
        if (!in_array($direction, $allowedDirections)) {
            $direction = 'ASC';
        }

        $sql = "
        SELECT users.id, users.name, users.email, users.phone, users.role_id, roles.role_name, users.deleted_at
        FROM users
        INNER JOIN roles ON users.role_id = roles.id
        WHERE (users.email LIKE CONCAT('%', :searchStr, '%')
        OR users.name LIKE CONCAT('%', :searchStr, '%')
        OR users.id = :searchId)";

        if ($roleId !== null) {
            $sql .= " AND users.role_id = :roleId";
        }

        $sql .= " ORDER BY $orderBy $direction LIMIT :limit OFFSET :offset";

        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->bindValue(':searchStr', $search, PDO::PARAM_STR);
        $stmt->bindValue(':searchId', is_numeric($search) ? (int)$search : 0, PDO::PARAM_INT);

        if ($roleId !== null) {
            $stmt->bindValue(':roleId', $roleId, PDO::PARAM_INT);
        }

        $stmt->execute();

        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return $users ?: [];
    }

    public function countAll($search = null, ?int $roleId = null)
    {
        $sql = "SELECT COUNT(*) as total
        FROM users
        INNER JOIN roles ON users.role_id = roles.id
        WHERE 1=1";

        if ($search) {
            $sql .= " AND (users.email LIKE CONCAT('%', :searchStr, '%')
              OR users.name LIKE CONCAT('%', :searchStr, '%')
              OR users.id = :searchId)";
        }

        if ($roleId !== null) {
            $sql .= " AND users.role_id = :roleId";
        }

        $stmt = $this->db->prepare($sql);

        if ($search) {
            $stmt->bindValue(':searchStr', $search, PDO::PARAM_STR);
            $stmt->bindValue(':searchId', is_numeric($search) ? (int)$search : 0, PDO::PARAM_INT);
        }

        if ($roleId !== null) {
            $stmt->bindValue(':roleId', $roleId, PDO::PARAM_INT);
        }

        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return isset($result['total']) ? (int)$result['total'] : 0;
    }


    public function findByIdIncludingDeleted(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE id = :id AND deleted_at IS NOT NULL");
        $stmt->execute([':id' => $id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        return $user ?: null;
    }

    public function create($data)
    {
        $stmt = $this->db->prepare(
            "INSERT INTO users (name, email, password, phone, role_id)
            VALUES (:name, :email, :password, :phone, :role_id)"
        );
        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

        $stmt->execute([
            ':name' => $data['name'],
            ':email' => $data['email'],
            ':password' => $passwordHash,
            ':phone' => $data['phone'],
            ':role_id' => $data['role_id'] ?? 0,
        ]);

        return $this->db->lastInsertId();
    }
    public function update($id, $data)
    {
        $stmt = $this->db->prepare(
            "UPDATE users
            SET
            name = :name,
            email = :email,
            phone = :phone,
            role_id = :role_id
            WHERE id = :id"
        );

        return $stmt->execute([
            ':id' => $id,
            ':name' => $data['name'],
            ':email' => $data['email'],
            ':phone' => $data['phone'],
            ':role_id' => $data['role_id'],
        ]);
    }

    public function updateRole($id, $role_id)
    {
        $stmt = $this->db->prepare("UPDATE users SET role_id=:role_id WHERE id=:id");
        return $stmt->execute([
            ':id' => $id,
            ':role_id' => $role_id,
        ]);
    }

    public function delete($id)
    {
        $stmt = $this->db->prepare("UPDATE users SET deleted_at = NOW() WHERE id=:id");
        return $stmt->execute([':id' => $id]);
    }

    public function restore($id)
    {
        $stmt = $this->db->prepare("UPDATE users SET deleted_at = NULL WHERE id=:id");
        return $stmt->execute([':id' => $id]);
    }
}
