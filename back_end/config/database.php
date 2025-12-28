<?php
/**
 * Database Configuration
 * Novamo - Global Affiliate Marketing Platform
 */

// Database credentials - InfinityFree
define('DB_HOST', 'sql109.infinityfree.com');
define('DB_NAME', 'if0_40781703_novamo_db');
define('DB_USER', 'if0_40781703');
define('DB_PASS', 'os7j4lge6abHx0');
define('DB_CHARSET', 'utf8mb4');

// Create database connection
class Database {
    private static $instance = null;
    private $connection;

    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            die(json_encode(['success' => false, 'message' => 'Database connection failed']));
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->connection;
    }

    private function __clone() {}
    public function __wakeup() {
        throw new Exception("Cannot unserialize singleton");
    }
}

function getDB() {
    return Database::getInstance()->getConnection();
}

// Redis connection for caching and real-time features
class RedisCache {
    private static $instance = null;
    private $redis;

    private function __construct() {
        if (class_exists('Redis')) {
            try {
                $this->redis = new Redis();
                $this->redis->connect('127.0.0.1', 6379);
            } catch (Exception $e) {
                $this->redis = null;
            }
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function get($key) {
        return $this->redis ? $this->redis->get($key) : null;
    }

    public function set($key, $value, $ttl = 3600) {
        if ($this->redis) {
            $this->redis->setex($key, $ttl, $value);
        }
    }

    public function delete($key) {
        if ($this->redis) {
            $this->redis->del($key);
        }
    }

    public function publish($channel, $message) {
        if ($this->redis) {
            $this->redis->publish($channel, json_encode($message));
        }
    }
}

function getCache() {
    return RedisCache::getInstance();
}
?>
