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

	router.Group(func(r chi.Router) {
		r.Use(application.AuthHandler.AuthMiddleware)

		r.With(middleware.RateLimit(5, time.Minute), application.AuthHandler.RequirePermission("manifests:create")).Post("/manifests/stream", application.ManifestHandler.HandleManifestStream)
		r.With(application.AuthHandler.RequirePermission("manifests:create")).Post("/manifests", application.ManifestHandler.HandleCreateManifest)
		r.With(application.AuthHandler.RequirePermission("manifests:read")).Get("/manifests/{id}", application.ManifestHandler.HandleGetManifestByID)
		r.With(application.AuthHandler.RequirePermission("manifests:read")).Get("/manifests", application.ManifestHandler.HandleListManifests)
		r.With(application.AuthHandler.RequirePermission("manifests:read")).Get("/manifests/all", application.ManifestHandler.HandleListAllManifests)
		r.With(application.AuthHandler.RequirePermission("manifests:export")).Post("/manifests/export", application.ManifestHandler.HandleExportManifests)

		r.With(application.AuthHandler.RequirePermission("parties:read")).Get("/parties/{id}", application.PartyHandler.HandleGetPartyByID)
		r.With(application.AuthHandler.RequirePermission("parties:read")).Get("/parties", application.PartyHandler.HandleListParties)
		r.With(application.AuthHandler.RequirePermission("parties:read")).Get("/parties/all", application.PartyHandler.HandleListAllParties)
		r.With(application.AuthHandler.RequirePermission("parties:export")).Post("/parties/export", application.PartyHandler.HandleExportParties)

		r.With(application.AuthHandler.RequirePermission("dest_ports:read")).Get("/dest_ports/{id}", application.DestPortHandler.HandleGetDestPortByID)
		r.With(application.AuthHandler.RequirePermission("dest_ports:read")).Get("/dest_ports", application.DestPortHandler.HandleListDestPorts)
		r.With(application.AuthHandler.RequirePermission("dest_ports:read")).Get("/dest_ports/all", application.DestPortHandler.HandleListAllDestPorts)
		r.With(application.AuthHandler.RequirePermission("dest_ports:export")).Post("/dest_ports/export", application.DestPortHandler.HandleExportDestPorts)

		r.With(application.AuthHandler.RequirePermissionOrStaffSelf("staff:read", "id")).Get("/staff/{id}", application.StaffHandler.HandleGetStaffByID)
		r.With(application.AuthHandler.RequirePermission("staff:update")).Put("/staff/{id}", application.StaffHandler.HandleUpdateStaff)
		r.With(application.AuthHandler.RequirePermission("staff:delete")).Delete("/staff/{id}", application.StaffHandler.HandleDeleteStaff)
		r.With(application.AuthHandler.RequirePermission("staff:read")).Get("/staff", application.StaffHandler.HandleListStaff)
		r.With(application.AuthHandler.RequirePermission("staff:read")).Get("/staff/all", application.StaffHandler.HandleListAllStaff)
		r.With(application.AuthHandler.RequirePermission("staff:export")).Post("/staff/export", application.StaffHandler.HandleExportStaff)

		r.With(application.AuthHandler.RequirePermission("roles:create")).Post("/roles", application.RoleHandler.HandleCreateRole)
		r.With(application.AuthHandler.RequirePermission("roles:read")).Get("/roles/{id}", application.RoleHandler.HandleGetRoleByID)
		r.With(application.AuthHandler.RequirePermission("roles:update")).Put("/roles/{id}", application.RoleHandler.HandleUpdateRole)
		r.With(application.AuthHandler.RequirePermission("roles:delete")).Delete("/roles/{id}", application.RoleHandler.HandleDeleteRole)
		r.With(application.AuthHandler.RequirePermission("roles:read")).Get("/roles", application.RoleHandler.HandleListRoles)
		r.With(application.AuthHandler.RequirePermission("roles:read")).Get("/roles/all", application.RoleHandler.HandleListAllRoles)
		r.With(application.AuthHandler.RequirePermission("roles:read")).Post("/roles/export", application.RoleHandler.HandleExportRoles)

		r.With(application.AuthHandler.RequirePermission("permissions:read")).Get("/permissions/all", application.PermissionHandler.HandleListAllPermissions)

		r.With(application.AuthHandler.RequirePermission("goods_descriptions:read")).Get("/goods_descriptions/{id}", application.GoodsDescriptionHandler.HandleGetGoodsDescriptionByID)
		r.With(application.AuthHandler.RequirePermission("goods_descriptions:read")).Get("/goods_descriptions", application.GoodsDescriptionHandler.HandleListGoodsDescriptions)
		r.With(application.AuthHandler.RequirePermission("goods_descriptions:read")).Get("/goods_descriptions/all", application.GoodsDescriptionHandler.HandleListAllGoodsDescriptions)
		r.With(application.AuthHandler.RequirePermission("goods_descriptions:export")).Post("/goods_descriptions/export", application.GoodsDescriptionHandler.HandleExportGoodsDescriptions)

		r.With(application.AuthHandler.RequirePermission("manifest_items:read")).Get("/manifest_items/{id}", application.ManifestItemHandler.HandleGetManifestItemByID)
		r.With(application.AuthHandler.RequirePermission("manifest_items:read")).Get("/manifest_items", application.ManifestItemHandler.HandleListManifestItems)
		r.With(application.AuthHandler.RequirePermission("manifest_items:read")).Get("/manifest_items/all", application.ManifestItemHandler.HandleListAllManifestItems)
		r.With(application.AuthHandler.RequirePermission("manifest_items:export")).Post("/manifest_items/export", application.ManifestItemHandler.HandleExportManifestItems)

		r.With(application.AuthHandler.RequirePermission("delivery_notes:create")).Post("/delivery_notes", application.DeliveryNoteHandler.HandleCreateDeliveryNote)
		r.With(application.AuthHandler.RequirePermission("delivery_notes:read")).Get("/delivery_notes/{id}", application.DeliveryNoteHandler.HandleGetDeliveryNoteByID)
		r.With(application.AuthHandler.RequirePermission("delivery_notes:read")).Get("/delivery_notes", application.DeliveryNoteHandler.HandleListDeliveryNotes)
		r.With(application.AuthHandler.RequirePermission("delivery_notes:delete")).Delete("/delivery_notes/{id}", application.DeliveryNoteHandler.HandleDeleteDeliveryNote)
		r.With(application.AuthHandler.RequirePermission("delivery_notes:export")).Post("/delivery_notes/export", application.DeliveryNoteHandler.HandleExportDeliveryNotes)

		r.With(middleware.RateLimit(3, time.Minute)).Post("/sms/send", application.SmsHandler.HandleSendSMS)
	})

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
		r.With(application.AuthHandler.RequirePermission("auth:read")).Get("/auth/usernames", application.AuthHandler.HandleListUsernames)
		r.Get("/auth/me", application.AuthHandler.HandleMe)
	})

	return router
}
