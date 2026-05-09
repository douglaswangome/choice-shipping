package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/staff/auth"
	"github.com/joho/godotenv"
)

func main() {
	env := os.Getenv("APP_ENV")
	if env == "" {
		env = "development"
	}

	envFile := fmt.Sprintf(".env.%s", env)
	if err := godotenv.Load(envFile); err != nil {
		log.Printf("warning: could not load %s: %v", envFile, err)
	}

	logger := log.New(os.Stdout, "", log.Ldate|log.Ltime|log.Lshortfile)

	db, err := database.Open(logger)
	if err != nil {
		log.Fatalf("failed to open db: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("failed to ping db: %v", err)
	}

	log.Printf("connected to %s database", env)

	if err := seedSuperAdmin(db); err != nil {
		log.Fatalf("failed to seed super admin: %v", err)
	}
}

func seedSuperAdmin(db *sql.DB) error {
	var exists bool
	if err := db.QueryRow(`
		SELECT EXISTS(SELECT 1 FROM auth WHERE username = 'superadmin')
	`).Scan(&exists); err != nil {
		return fmt.Errorf("checking existing superadmin: %w", err)
	}

	if exists {
		log.Println("superadmin already exists — nothing to do")
		log.Println("to reset the password use the change-password endpoint")
		return nil
	}

	plainPassword, err := auth.GeneratePassword(12)
	if err != nil {
		return fmt.Errorf("generating password: %w", err)
	}

	hashedPassword, err := auth.HashPassword(plainPassword)
	if err != nil {
		return fmt.Errorf("hashing password: %w", err)
	}

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer func() {
		if err != nil {
			_ = tx.Rollback()
		}
	}()

	var staffID string
	if err = tx.QueryRow(`
		INSERT INTO staff (name, phone)
		VALUES ('Super Admin', '+254000000000')
		RETURNING id
	`).Scan(&staffID); err != nil {
		return fmt.Errorf("creating staff: %w", err)
	}

	if _, err = tx.Exec(`
		INSERT INTO auth (staff_id, role_id, username, password, must_change_password)
		VALUES ($1, '00000000-0000-0000-0000-000000000001', 'superadmin', $2, TRUE)
	`, staffID, hashedPassword); err != nil {
		return fmt.Errorf("creating auth: %w", err)
	}

	if err = tx.Commit(); err != nil {
		return err
	}

	fmt.Println()
	fmt.Println("========================================")
	fmt.Printf("  username : superadmin\n")
	fmt.Printf("  password : %s\n", plainPassword)
	fmt.Println("  must_change_password : true")
	fmt.Println("  COPY THIS — it will not be shown again")
	fmt.Println("========================================")
	fmt.Println()

	return nil
}
