package database

import (
	"database/sql"
	"fmt"
	"io/fs"
	"log"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
)

type Config struct {
	Host     string
	User     string
	Password string
	Name     string
	Port     string
	SSLMode  string
}

func configFromEnv() Config {
	defaultSSLMode := "disable"

	if os.Getenv("APP_ENV") == "production" {
		defaultSSLMode = "require"
	}

	return Config{
		Host:     getEnv("POSTGRES_HOST", "postgres_host"),
		User:     getEnv("POSTGRES_USER", "postgres_user"),
		Password: getEnv("POSTGRES_PASSWORD", "postgres_password"),
		Name:     getEnv("POSTGRES_NAME", "postgres_name"),
		Port:     getEnv("POSTGRES_PORT", "postgres_port"),
		SSLMode:  getEnv("POSTGRES_SSL_MODE", defaultSSLMode),
	}
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}

func Open(logger *log.Logger) (*sql.DB, error) {
	config := configFromEnv()
	dataSourceName := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		config.Host,
		config.User,
		config.Password,
		config.Name,
		config.Port,
		config.SSLMode,
	)
	db, err := sql.Open("pgx", dataSourceName)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	logger.Printf("Successfully connected to the database: %s\n", config.Name)
	return db, nil
}

func MigrateFS(db *sql.DB, migrationFS fs.FS, dir string) error {
	goose.SetBaseFS(migrationFS)
	defer func() {
		goose.SetBaseFS(nil) // Reset the base FS after migration
	}()

	return Migrate(db, dir)
}

func Migrate(db *sql.DB, dir string) error {
	err := goose.SetDialect("postgres")
	if err != nil {
		return fmt.Errorf("failed to set goose dialect: %w", err)
	}

	err = goose.Up(db, dir)
	if err != nil {
		return fmt.Errorf("failed to migrate: %w", err)
	}

	fmt.Println("Successfully migrated the database")
	return nil
}
