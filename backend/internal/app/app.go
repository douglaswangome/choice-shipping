package app

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/delivery_note"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/dest_port"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/goods_description"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/manifest_item"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/party"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/role"
	permission2 "github.com/douglaswangome/choice_shipping/backend/internal/domains/role/permission"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/sms"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/staff"
	"github.com/douglaswangome/choice_shipping/backend/internal/domains/staff/auth"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/douglaswangome/choice_shipping/backend/migrations"
	"github.com/joho/godotenv"
)

type Application struct {
	StartTime               time.Time
	Logger                  *log.Logger
	Database                *sql.DB
	Environment             string
	Version                 string
	ManifestHandler         *manifest.Handler
	ManifestItemHandler     *manifest_item.Handler
	PartyHandler            *party.Handler
	DestPortHandler         *dest_port.Handler
	GoodsDescriptionHandler *goods_description.Handler
	SmsHandler              *sms.Handler
	DeliveryNoteHandler     *delivery_note.Handler
	AuthHandler             *auth.Handler
	StaffHandler            *staff.Handler
	RoleHandler             *role.Handler
	PermissionHandler       *permission2.Handler
}

func NewApplication() (*Application, error) {
	logger := log.New(os.Stdout, "", log.Ldate|log.Ltime|log.Llongfile)

	env := os.Getenv("APP_ENV")
	if env == "" {
		env = "development"
	}

	envFile := fmt.Sprintf(".env.%s", env)
	if err := godotenv.Load(envFile, ".env"); err != nil {
		logger.Printf("Note: No %s or .env file found, using system variables\n", envFile)
	}
	aiService, err := manifest.NewAIService()
	if err != nil {
		return nil, fmt.Errorf("error initializing AI service: %s", err)
	}

	db, err := database.Open(logger)
	if err != nil {
		return nil, err
	}

	err = database.MigrateFS(db, migrations.FS, ".")
	if err != nil {
		_ = db.Close()
		return nil, err
	}

	partyRepository := party.NewPostgresPartyRepository(db)
	partyHandler := party.NewPartyHandler(logger, partyRepository)

	destPortRepository := dest_port.NewPostgresDestPortRepository(db)
	destPortHandler := dest_port.NewDestPortHandler(logger, destPortRepository)

	goodsDescriptionRepository := goods_description.NewPostgresGoodsDescriptionRepository(db)
	goodsDescriptionHandler := goods_description.NewGoodsDescriptionHandler(logger, goodsDescriptionRepository)

	manifestItemRepository := manifest_item.NewPostgresManifestItemRepository(db)
	manifestItemHandler := manifest_item.NewManifestItemHandler(logger, manifestItemRepository)

	manifestRepository := manifest.NewPostgresManifestRepository(db)
	manifestHandler := manifest.NewManifestHandler(
		logger,
		aiService,
		manifestRepository,
		manifestItemRepository,
		goodsDescriptionRepository,
		partyRepository,
		destPortRepository,
	)

	messagingService := sms.NewMessagingService(manifestItemRepository)
	smsHandler := sms.NewSmsHandler(logger, messagingService)

	authRepository := auth.NewPostgresAuthRepository(db)
	authService := auth.NewAuthService(db, authRepository, messagingService)
	authHandler := auth.NewAuthHandler(logger, authService)

	staffRepository := staff.NewPostgresStaffRepository(db)
	staffHandler := staff.NewStaffHandler(logger, staffRepository)

	roleRepository := role.NewPostgresRoleRepository(db)
	roleHandler := role.NewRoleHandler(logger, roleRepository)

	permissionRepository := permission2.NewPostgresPermissionRepository(db)
	permissionHandler := permission2.NewPermissionHandler(logger, permissionRepository)

	deliveryNoteRepository := delivery_note.NewPostgresDeliveryNoteRepository(db, goodsDescriptionRepository, manifestItemRepository)
	deliveryNoteHandler := delivery_note.NewDeliveryNoteHandler(
		logger,
		deliveryNoteRepository,
		partyRepository,
		goodsDescriptionRepository,
		staffRepository,
	)

	app := &Application{
		Logger:                  logger,
		Environment:             env,
		Database:                db,
		StartTime:               time.Now(),
		Version:                 "0.0.0",
		ManifestHandler:         manifestHandler,
		ManifestItemHandler:     manifestItemHandler,
		PartyHandler:            partyHandler,
		DestPortHandler:         destPortHandler,
		GoodsDescriptionHandler: goodsDescriptionHandler,
		SmsHandler:              smsHandler,
		DeliveryNoteHandler:     deliveryNoteHandler,
		AuthHandler:             authHandler,
		StaffHandler:            staffHandler,
		RoleHandler:             roleHandler,
		PermissionHandler:       permissionHandler,
	}

	return app, nil
}

func (app *Application) HealthCheck(w http.ResponseWriter, r *http.Request) {
	start := time.Now()

	// Check DB connection
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()

	dbStatus := "up"
	if err := app.Database.PingContext(ctx); err != nil {
		dbStatus = "down"
	}

	latency := time.Since(start).Milliseconds()

	statusCode := http.StatusOK
	if dbStatus != "up" {
		statusCode = http.StatusInternalServerError
	}

	response := map[string]interface{}{
		"status":      "ok",
		"environment": app.Environment,
		"latency":     fmt.Sprintf("%dms", latency),
		"database": utils.Envelope{
			"status": dbStatus,
		},
		"time":    time.Now(),
		"uptime":  time.Since(app.StartTime).Seconds(),
		"version": "0.0.0",
	}

	_ = utils.WriteJson(w, statusCode, utils.Envelope{"data": response})
}
