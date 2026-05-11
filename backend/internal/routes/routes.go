package routes

import (
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/app"
	"github.com/douglaswangome/choice_shipping/backend/internal/middleware"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/cors"
)

func SetupRoutes(application *app.Application) *chi.Mux {
	router := chi.NewRouter()

	router.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	router.Get("/health", application.HealthCheck)

	router.With(middleware.RateLimit(5, time.Minute)).Post("/manifests/stream", application.ManifestHandler.HandleManifestStream)
	router.Post("/manifests", application.ManifestHandler.HandleCreateManifest)
	router.Get("/manifests/{id}", application.ManifestHandler.HandleGetManifestByID)
	router.Get("/manifests", application.ManifestHandler.HandleListManifests)
	router.Get("/manifests/all", application.ManifestHandler.HandleListAllManifests)
	router.Post("/manifests/export", application.ManifestHandler.HandleExportManifests)

	router.Get("/parties/{id}", application.PartyHandler.HandleGetPartyByID)
	router.Get("/parties", application.PartyHandler.HandleListParties)
	router.Get("/parties/all", application.PartyHandler.HandleListAllParties)
	router.Post("/parties/export", application.PartyHandler.HandleExportParties)

	router.Get("/dest_ports/{id}", application.DestPortHandler.HandleGetDestPortByID)
	router.Get("/dest_ports", application.DestPortHandler.HandleListDestPorts)
	router.Get("/dest_ports/all", application.DestPortHandler.HandleListAllDestPorts)
	router.Post("/dest_ports/export", application.DestPortHandler.HandleExportDestPorts)

	router.Get("/staff/{id}", application.StaffHandler.HandleGetStaffByID)
	router.Put("/staff/{id}", application.StaffHandler.HandleUpdateStaff)
	router.Delete("/staff/{id}", application.StaffHandler.HandleDeleteStaff)
	router.Get("/staff", application.StaffHandler.HandleListStaff)
	router.Get("/staff/all", application.StaffHandler.HandleListAllStaff)
	router.Post("/staff/export", application.StaffHandler.HandleExportStaff)

	router.Post("/roles", application.RoleHandler.HandleCreateRole)
	router.Get("/roles/{id}", application.RoleHandler.HandleGetRoleByID)
	router.Put("/roles/{id}", application.RoleHandler.HandleUpdateRole)
	router.Delete("/roles/{id}", application.RoleHandler.HandleDeleteRole)
	router.Get("/roles", application.RoleHandler.HandleListRoles)
	router.Get("/roles/all", application.RoleHandler.HandleListAllRoles)
	router.Post("/roles/export", application.RoleHandler.HandleExportRoles)

	router.Get("/permissions/all", application.PermissionHandler.HandleListAllPermissions)

	router.Get("/goods_descriptions/{id}", application.GoodsDescriptionHandler.HandleGetGoodsDescriptionByID)
	router.Get("/goods_descriptions", application.GoodsDescriptionHandler.HandleListGoodsDescriptions)
	router.Get("/goods_descriptions/all", application.GoodsDescriptionHandler.HandleListAllGoodsDescriptions)
	router.Post("/goods_descriptions/export", application.GoodsDescriptionHandler.HandleExportGoodsDescriptions)

	router.Get("/manifest_items/{id}", application.ManifestItemHandler.HandleGetManifestItemByID)
	router.Get("/manifest_items", application.ManifestItemHandler.HandleListManifestItems)
	router.Get("/manifest_items/all", application.ManifestItemHandler.HandleListAllManifestItems)
	router.Post("/manifest_items/export", application.ManifestItemHandler.HandleExportManifestItems)

	router.Post("/delivery_notes", application.DeliveryNoteHandler.HandleCreateDeliveryNote)
	router.Get("/delivery_notes/{id}", application.DeliveryNoteHandler.HandleGetDeliveryNoteByID)
	router.Get("/delivery_notes", application.DeliveryNoteHandler.HandleListDeliveryNotes)
	router.Delete("/delivery_notes/{id}", application.DeliveryNoteHandler.HandleDeleteDeliveryNote)
	router.Post("/delivery_notes/export", application.DeliveryNoteHandler.HandleExportDeliveryNotes)

	router.With(middleware.RateLimit(3, time.Minute)).Post("/sms/send", application.SmsHandler.HandleSendSMS)

	router.With(middleware.RateLimit(5, time.Hour)).Post("/auth/register", application.AuthHandler.HandleRegister)
	router.With(middleware.RateLimit(5, 15*time.Minute)).Post("/auth/login", application.AuthHandler.HandleLogin)
	router.With(middleware.RateLimit(10, time.Minute)).Post("/auth/refresh", application.AuthHandler.HandleRefreshToken)
	router.With(middleware.RateLimit(3, 10*time.Minute)).Post("/auth/reset-password", application.AuthHandler.HandleRequestPasswordReset)
	router.With(middleware.RateLimit(5, 10*time.Minute)).Post("/auth/reset-password/verify", application.AuthHandler.HandleVerifyResetCode)
	router.With(middleware.RateLimit(5, 10*time.Minute)).Post("/auth/reset-password/confirm", application.AuthHandler.HandleResetPassword)

	router.Group(func(r chi.Router) {
		r.Use(application.AuthHandler.AuthMiddleware)
		r.Post("/auth/logout", application.AuthHandler.HandleLogout)
		r.Post("/auth/change-password", application.AuthHandler.HandleChangePassword)
		r.Get("/auth/usernames", application.AuthHandler.HandleListUsernames)
		r.Get("/auth/me", application.AuthHandler.HandleMe)
	})

	return router
}
