package middleware

import (
	"context"
	"net"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/douglaswangome/choice_shipping/backend/internal/utils"
)

type rateEntry struct {
	count   int
	resetAt time.Time
}

type rateLimiter struct {
	mu      sync.Mutex
	max     int
	window  time.Duration
	entries map[string]*rateEntry
}

func newRateLimiter(max int, window time.Duration) *rateLimiter {
	return &rateLimiter{
		max:     max,
		window:  window,
		entries: make(map[string]*rateEntry),
	}
}

func RateLimit(max int, window time.Duration) func(http.Handler) http.Handler {
	return RateLimitWithContext(context.Background(), max, window)
}

func RateLimitWithContext(ctx context.Context, max int, window time.Duration) func(http.Handler) http.Handler {
	limiter := newRateLimiter(max, window)
	startCleanup(ctx, limiter)

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			key := clientKey(r)
			now := time.Now()

			limiter.mu.Lock()
			entry, ok := limiter.entries[key]
			if !ok || now.After(entry.resetAt) {
				entry = &rateEntry{count: 0, resetAt: now.Add(limiter.window)}
				limiter.entries[key] = entry
			}

			entry.count++
			exceeded := entry.count > limiter.max
			resetAt := entry.resetAt
			remaining := limiter.max - entry.count
			limiter.mu.Unlock()

			if remaining < 0 {
				remaining = 0
			}

			// ✅ Informational headers on every response
			w.Header().Set("X-RateLimit-Limit", strconv.Itoa(limiter.max))
			w.Header().Set("X-RateLimit-Remaining", strconv.Itoa(remaining))
			w.Header().Set("X-RateLimit-Reset", strconv.FormatInt(resetAt.Unix(), 10))

			if exceeded {
				retryAfter := time.Until(resetAt)
				if retryAfter < 0 {
					retryAfter = 0
				}
				retrySeconds := int(retryAfter.Seconds())
				w.Header().Set("Retry-After", strconv.Itoa(retrySeconds))
				_ = utils.WriteJson(w, http.StatusTooManyRequests, utils.Envelope{
					"error":               "rate limit exceeded",
					"retry_after_seconds": retrySeconds,
					"reset_at":            resetAt.UTC().Format(time.RFC3339),
				})
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func startCleanup(ctx context.Context, limiter *rateLimiter) {
	interval := limiter.window
	if interval > time.Minute {
		interval = time.Minute
	}
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				now := time.Now()
				limiter.mu.Lock()
				for key, entry := range limiter.entries {
					if now.After(entry.resetAt) {
						delete(limiter.entries, key)
					}
				}
				limiter.mu.Unlock()
			case <-ctx.Done(): // ← stops on server shutdown
				return
			}
		}
	}()
}

func clientKey(r *http.Request) string {
	ip := clientIP(r)
	path := strings.TrimRight(r.URL.Path, "/")
	return ip + "|" + r.Method + "|" + path
}

func clientIP(r *http.Request) string {
	if forwarded := r.Header.Get("X-Forwarded-For"); forwarded != "" {
		parts := strings.Split(forwarded, ",")
		return strings.TrimSpace(parts[len(parts)-1])
	}
	if ip := r.Header.Get("X-Real-IP"); ip != "" {
		return ip
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil && host != "" {
		return host
	}
	return r.RemoteAddr
}
