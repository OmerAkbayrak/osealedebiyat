# Sözcük Avı — Render'a temiz yükleme

Bu arşiv, GitHub deposunun kök dizinine yüklenecek şekilde hazırlanmıştır.

## GitHub'a yükleme

1. ZIP'i bilgisayarına çıkar.
2. GitHub'da `edebiyatoseal1` deposunu aç.
3. Depodaki mevcut dosya ve klasörleri tamamen sil.
4. Bu arşivden çıkan **içerikleri** (klasörün kendisini değil) deponun kök dizinine yükle.
5. `index.html`, `package.json`, `src/` ve `public/` aynı seviyede görünmeli.
6. Commit oluştur.

## Render Static Site ayarları

- Root Directory: boş bırak
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Node: `.node-version` dosyasıyla 22.16.0

`render.yaml` aynı ayarları Blueprint olarak tanımlar.

## Ana dosya yapısı

```text
index.html
package.json
vite.config.ts
.node-version
render.yaml
src/
  main.tsx
  App.tsx
  index.css
  components/
  data/
  utils/
  assets/
public/
  assets/
```

`.aistudio/` içindeki geçici çalışma önbelleği pakete alınmamıştır; uygulamanın çalışma dosyaları ve kullanılan görseller korunmuştur.
