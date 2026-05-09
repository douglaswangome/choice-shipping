package main

import (
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/app"
	"github.com/douglaswangome/choice_shipping/backend/internal/routes"
)

func main() {
	portStr := os.Getenv("PORT")
	port, err := strconv.Atoi(portStr)
	if portStr == "" || err != nil {
		port = 8080
	}

	application, err := app.NewApplication()
	if err != nil {
		panic(err)
	}
	defer func(Database *sql.DB) {
		err := Database.Close()
		if err != nil {
			panic(err)
		}
	}(application.Database)

	r := routes.SetupRoutes(application)
	server := http.Server{
		Addr:        fmt.Sprintf(":%d", port),
		Handler:     r,
		IdleTimeout: time.Minute,
		ReadTimeout: 10 * time.Second,
	}

	application.Logger.Println("Starting server on port", port)
	err = server.ListenAndServe()
	if err != nil {
		application.Logger.Fatalln(err)
	}
}
