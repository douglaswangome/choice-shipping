package auth

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strings"

	"github.com/douglaswangome/choice_shipping/backend/internal/database"
	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

const (
	cookieName            = "refresh_token"
	contextKeyAuthID      = contextKey("auth_id")
	contextKeyPermissions = contextKey("permissions")
	contextKeyStaffID     = contextKey("staff_id")
)

type contextKey string

type Handler struct {
	Logger  *log.Logger
	Service *Service
}

func NewAuthHandler(logger *log.Logger, service *Service) *Handler {
	return &Handler{Logger: logger, Service: service}
}

func (h *Handler) HandleRegister(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request"})
		return
	}

	result, err := h.Service.Register(req)
	if err != nil {
		h.Logger.Println("Error registering staff:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": err.Error()})
		return
	}

	_ = utils.WriteJson(w, http.StatusCreated, utils.Envelope{"staff": result})
}

func (h *Handler) HandleLogin(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request"})
		return
	}

	ip := extractIP(r)
	ua := r.Header.Get("User-Agent")

	result, rawRefresh, err := h.Service.Login(req, ip, ua)
	if err != nil {
		_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": err.Error()})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     cookieName,
		Value:    result.AccessToken,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
		MaxAge:   int(accessTokenDuration.Seconds()),
	})

	http.SetCookie(w, &http.Cookie{
		Name:     cookieName,
		Value:    rawRefresh,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/auth/refresh",
		MaxAge:   int(refreshTokenDuration.Seconds()),
	})

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{
		"must_change_password": result.MustChangePassword,
	})
}

func (h *Handler) HandleLogout(w http.ResponseWriter, r *http.Request) {
	authID := r.Context().Value(contextKeyAuthID).(uuid.UUID)

	if err := h.Service.Logout(r.Context(), authID); err != nil {
		h.Logger.Println("Error logging out:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": err.Error()})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     cookieName,
		Value:    "",
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/auth",
		MaxAge:   -1,
	})

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "logged out successfully"})
}

func (h *Handler) HandleChangePassword(w http.ResponseWriter, r *http.Request) {
	authID := r.Context().Value(contextKeyAuthID).(uuid.UUID)

	var req ChangePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request"})
		return
	}

	if err := h.Service.ChangePassword(r.Context(), authID, req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "access_token",
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		MaxAge:   -1,
	})

	http.SetCookie(w, &http.Cookie{
		Name:     "refresh_token",
		Value:    "",
		Path:     "/auth/refresh",
		HttpOnly: true,
		MaxAge:   -1,
	})

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "password changed — please log in again"})
}

func (h *Handler) HandleRefreshToken(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie(cookieName)
	if err != nil {
		_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "missing refresh token"})
		return
	}

	newAccessToken, err := h.Service.RefreshToken(cookie.Value, extractIP(r), r.Header.Get("User-Agent"))
	if err != nil {
		_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": err.Error()})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "access_token",
		Value:    newAccessToken,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   int(accessTokenDuration.Seconds()),
	})

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "Sign in successful"})
}

func (h *Handler) HandleRequestPasswordReset(w http.ResponseWriter, r *http.Request) {
	var req RequestPasswordResetRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	if req.Phone == "" {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "phone is required"})
		return
	}

	ctx := database.WithAuditContext(r.Context(), database.AuditContext{
		ActorID:   "system",
		ActorType: "system",
		ActorIP:   extractIP(r),
		UserAgent: r.UserAgent(),
	})
	if err := h.Service.RequestPasswordReset(ctx, req.Phone, r.RemoteAddr); err != nil {
		h.Logger.Println("Password reset request failed:", err)
	}
	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "if that phone is registered, a reset code has been sent"})
}

func (h *Handler) HandleVerifyResetCode(w http.ResponseWriter, r *http.Request) {
	var req VerifyResetCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	if req.Phone == "" || req.Code == "" {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "phone and code are required"})
		return
	}

	ctx := database.WithAuditContext(r.Context(), database.AuditContext{
		ActorID:   "system",
		ActorType: "system",
		ActorIP:   extractIP(r),
		UserAgent: r.UserAgent(),
	})
	if err := h.Service.VerifyResetCode(ctx, req.Phone, req.Code, r.RemoteAddr); err != nil {
		h.Logger.Println("Code verification failed:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "code verified — proceed to reset password"})
}

func (h *Handler) HandleResetPassword(w http.ResponseWriter, r *http.Request) {
	var req ConfirmPasswordResetRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid request payload"})
		return
	}

	if req.Phone == "" || req.NewPassword == "" {
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "phone and new_password are required"})
		return
	}

	ctx := database.WithAuditContext(r.Context(), database.AuditContext{
		ActorID:   "system",
		ActorType: "system",
		ActorIP:   extractIP(r),
		UserAgent: r.UserAgent(),
	})
	if err := h.Service.ResetPassword(ctx, req.Phone, req.NewPassword, r.RemoteAddr); err != nil {
		h.Logger.Println("Password reset failed:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": err.Error()})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "password reset successful"})
}

func (h *Handler) HandleListUsernames(w http.ResponseWriter, _ *http.Request) {
	usernames, err := h.Service.Repo.ListUsernames()
	if err != nil {
		h.Logger.Println("Error listing usernames:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to fetch usernames"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"usernames": usernames})
}

func (h *Handler) HandleMe(w http.ResponseWriter, r *http.Request) {
	authID := r.Context().Value(contextKeyAuthID).(uuid.UUID)

	record, err := h.Service.Repo.GetAuthByID(authID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "not authenticated"})
			return
		}
		h.Logger.Println("Error fetching auth record:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to fetch user"})
		return
	}

	if !record.IsActive {
		_ = utils.WriteJson(w, http.StatusForbidden, utils.Envelope{"error": "account is inactive"})
		return
	}

	permissions := record.Permissions
	if permissions == nil {
		permissions = []string{}
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"auth": map[string]any{
		"id":                   record.ID,
		"staff_id":             record.StaffID,
		"username":             record.Username,
		"role":                 record.RoleName,
		"role_id":              record.RoleID,
		"permissions":          permissions,
		"must_change_password": record.MustChangePassword,
	}})
}

func (h *Handler) AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie("access_token")
		if err != nil {
			_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "missing access token"})
			return
		}

		rawToken := cookie.Value
		tokenHash := hashToken(rawToken)

		blacklisted, _ := h.Service.Repo.IsTokenBlacklisted(tokenHash)
		if blacklisted {
			_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "token revoked"})
			return
		}

		authID, err := h.Service.Repo.GetAuthIDByAccessToken(tokenHash)
		if err != nil {
			_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "invalid or expired token"})
			return
		}

		record, err := h.Service.Repo.GetAuthByID(authID)
		if err != nil {
			_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "auth not found"})
			return
		}

		isChangePasswordPath := r.URL.Path == "/auth/change-password"
		isMePath := r.URL.Path == "/auth/me"

		if record.MustChangePassword && !isChangePasswordPath && !isMePath {
			_ = utils.WriteJson(w, http.StatusForbidden, utils.Envelope{"error": "password change required"})
			return
		}

		permissions := record.Permissions
		if permissions == nil {
			permissions = []string{}
		}

		ctx := context.WithValue(r.Context(), contextKeyAuthID, authID)
		ctx = context.WithValue(ctx, contextKeyPermissions, permissions)
		ctx = context.WithValue(ctx, contextKeyStaffID, record.StaffID)
		ctx = database.WithAuditContext(ctx, database.AuditContext{
			ActorID:   record.StaffID.String(),
			ActorType: "staff",
			ActorIP:   extractIP(r),
			UserAgent: r.UserAgent(),
		})
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func (h *Handler) RequirePermission(permission string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			permissions, ok := r.Context().Value(contextKeyPermissions).([]string)
			if !ok {
				_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "not authenticated"})
				return
			}
			if !hasPermission(permissions, permission) {
				_ = utils.WriteJson(w, http.StatusForbidden, utils.Envelope{"error": "missing permission"})
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func (h *Handler) RequirePermissionOrStaffSelf(permission string, staffIDParam string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			permissions, ok := r.Context().Value(contextKeyPermissions).([]string)
			if !ok {
				_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "not authenticated"})
				return
			}
			if hasPermission(permissions, permission) {
				next.ServeHTTP(w, r)
				return
			}

			staffID, ok := r.Context().Value(contextKeyStaffID).(uuid.UUID)
			if !ok {
				_ = utils.WriteJson(w, http.StatusUnauthorized, utils.Envelope{"error": "not authenticated"})
				return
			}

			paramValue := chi.URLParam(r, staffIDParam)
			if paramValue == "" {
				_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "missing staff id"})
				return
			}

			requestedID, err := uuid.Parse(paramValue)
			if err != nil {
				_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid staff id"})
				return
			}

			if requestedID != staffID {
				_ = utils.WriteJson(w, http.StatusForbidden, utils.Envelope{"error": "missing permission"})
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func hasPermission(permissions []string, permission string) bool {
	for _, candidate := range permissions {
		if candidate == permission {
			return true
		}
	}
	return false
}

func extractIP(r *http.Request) string {
	if forwarded := r.Header.Get("X-Forwarded-For"); forwarded != "" {
		return strings.Split(forwarded, ",")[0]
	}
	return r.RemoteAddr
}
