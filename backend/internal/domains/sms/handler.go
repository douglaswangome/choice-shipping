package sms

import (
	"encoding/json"
	"log"
	"net/http"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
)

type Handler struct {
	Logger  *log.Logger
	Service *MessagingService
}

func NewSmsHandler(logger *log.Logger, service *MessagingService) *Handler {
	return &Handler{
		Logger:  logger,
		Service: service,
	}
}

func (h *Handler) HandleSendSMS(w http.ResponseWriter, r *http.Request) {
	var payload []SMS
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		h.Logger.Println("Error decoding payload:", err)
		_ = utils.WriteJson(w, http.StatusBadRequest, utils.Envelope{"error": "invalid payload"})
		return
	}

	if err := h.Service.SendMessage(r.Context(), payload); err != nil {
		h.Logger.Println("Error sending SMS:", err)
		_ = utils.WriteJson(w, http.StatusInternalServerError, utils.Envelope{"error": "failed to send sms"})
		return
	}

	_ = utils.WriteJson(w, http.StatusOK, utils.Envelope{"message": "Message sent successfully"})
}
