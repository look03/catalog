
help: ## Show this help
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo "\n  Allowed for overriding next properties:\n\n\
		Usage example:\n\
	    	make up"
# --- [ Init ] --------------------------------------------------------------------------------------------------

init: check-env init-folders install-modules-api build up ## Инициализация проекта

init-folders:
	sudo chown -R $(USER):$(USER) ../catalog \
	&& sudo chown -R $(USER):$(USER) src/ \

dev-front: ## run dev server
	@cd ./src/front && npm run dev

build-front: ## build front scripts from source
	@cd ./src/front/src && npm i --no-package-lock && npm run build

install-modules-api: ## webserver install modules
	@cd ./src/api && npm i --no-package-lock

check-env: ## Проверка обязательных переменных .env
	@sh ./scripts/check-env.sh

build: check-env ## Сборка docker контейнеров приложения
	@docker compose build

up: check-env ## Сборка и поднятие docker контейнеров при помощи docker-compose
	@docker compose -f docker-compose.yml up -d --remove-orphans

down: ## Удаление docker контейнеров
	@docker compose down