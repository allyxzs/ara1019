.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1019 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1019 demo

grafico:
	./bin/ara1019 grafico > assets/grafico.svg

serve:
	./bin/ara1019 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1019 grafico > /tmp/ara1019-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1019-grafico-check.svg
	./bin/ara1019 demo > /dev/null
	./bin/ara1019 simulate exemplo/cenario.json > /dev/null

clean:
	rm -rf node_modules dist
