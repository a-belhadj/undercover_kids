.PHONY: up build preview lint typecheck test check trivy clean install

# Dev server accessible sur le réseau local
up:
	npm run dev

# Build production
build:
	npm run build

# Preview du build de prod (réseau local)
preview:
	npm run preview

# Lint
lint:
	npm run lint

# Type check
typecheck:
	npm run typecheck

# Lint + typecheck (comme la CI)
check: lint typecheck test

# Tests
test:
	npm run test

# Scan vulnérabilités & secrets (comme la CI)
trivy:
	trivy fs --scanners vuln,secret --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 --skip-dirs node_modules,dist .

# Install des dépendances
install:
	npm ci

# Clean
clean:
	rm -rf dist node_modules
