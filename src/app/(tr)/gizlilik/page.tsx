import Link from "next/link";
import { LegalPageShell, legalPageMetadata } from "../../components/legal-page-shell";
import { privacyUrl } from "../../seo";

export const metadata = legalPageMetadata(
  "Gizlilik Politikası",
  "Tarihi Van Kahvaltı Evi web sitesi ve iletişim kanalları için gizlilik açıklaması.",
  privacyUrl,
);

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Kişisel veriler"
      title="Gizlilik Politikası"
      description="Tarihi Van Kahvaltı Evi web sitesi ve iletişim kanalları için gizlilik açıklaması."
      url={privacyUrl}
      lastUpdated="2 Ekim 2026"
    >
      <section>
        <h2>Bu sayfanın kapsamı</h2>
        <p>
          Bu açıklama, Tarihi Van Kahvaltı Evi web sitesini ziyaret ettiğinizde ve telefon ya da WhatsApp
          üzerinden rezervasyon bilgisi talep ettiğinizde oluşabilecek veri işlemlerini açıklar.
        </p>
      </section>
      <section>
        <h2>Hangi bilgiler işlenebilir?</h2>
        <ul>
          <li>Rezervasyon formuna yazdığınız ad, telefon, tarih, saat, kişi sayısı, hizmet tercihi ve isteğe bağlı not.</li>
          <li>Form gönderildiğinde rezervasyon talebinizi yönetmek ve size yanıt vermek için rezervasyon kaydında işlenen bilgiler.</li>
          <li>Rezervasyonların kaynağını ve ziyaret sonuçlarını ölçmek için kampanya kısa kodunu, varsa WhatsApp referansını ve işletmenin işaretlediği mesaj, teyit ve katılım durumlarını kaydederiz. Hazır WhatsApp metnindeki kodu göndermeden önce silebilirsiniz. WhatsApp Business Platform bağlantısı etkinse sistem gelen mesajda kayıt referansını arar ve eşleşen talebi mesaj alındı olarak işaretler. Mesaj metni siteye kaydedilmez.</li>
          <li>WhatsApp üzerinden sizin gönderdiğiniz tarih, saat, kişi sayısı, tercih ve isteğe bağlı not.</li>
          <li>Telefon veya e-posta yoluyla sizin paylaştığınız iletişim ve rezervasyon bilgileri.</li>
          <li>Sunucu güvenliği için hosting sağlayıcısının tutabileceği temel istek ve hata kayıtları.</li>
          <li>İsteğe bağlı ziyaret ölçümüne izin verirseniz reklam tıklama kimliğinizi şifreli olarak rezervasyonla ilişkilendiririz. İşletmenin katılımı doğrulaması halinde tıklama kimliği, takma bir işlem kodu ve kayıt zamanı Google Ads ile paylaşılabilir. Bu aktarımda ad ve telefon bulunmaz. Eşleştirme en fazla 30 gün kullanılabilir, süre sonunda ilk kayıt güncellemesinde temizlenir. İzin vermeden rezervasyon yapabilir ve işletmeye başvurarak sonraki aktarımları durdurabilirsiniz.</li>
          <li>Google Analytics tarafından üretilen sayfa görüntüleme ve etkileşim ölçümleri.</li>
        </ul>
        <p>
          Formu gönderdiğinizde talebinizin bilgileri rezervasyon kaydına alınır ve WhatsApp&apos;ta size
          göndermeniz için bir mesaj taslağı açılır. Bu kayıt kesin masa onayı değildir; müsaitliği işletme
          WhatsApp üzerinden ayrıca teyit eder.
        </p>
      </section>
      <section>
        <h2>Üçüncü taraf hizmetleri</h2>
        <p>
          Site kullanım istatistikleri için Google Analytics 4 ve dönüşüm ölçümü için Google Ads kullanılır. Telefon, yol tarifi ve WhatsApp tıklaması kaydedilen masa talebinden ayrı ölçülür; bunlar kesinleşmiş rezervasyon anlamına gelmez. Formdaki müşteri adı, telefon, tarih ve not analitik olaylarına gönderilmez. Dönüşüm tekrarlarını ayırmak için rezervasyon erişim kodunun kendisi yerine tek yönlü bir özet kullanılır. Google sinyalleri ve reklam kişiselleştirme sinyalleri kodda kapalıdır. Google Haritalar,
          Instagram ve WhatsApp bağlantılarını açtığınızda ilgili hizmetin kendi gizlilik koşulları geçerlidir.
          Harita, siz “Haritayı yükle” seçeneğini kullanmadan üçüncü taraf harita dosyalarını indirmez.
        </p>
      </section>
      <section>
        <h2>Saklama, güvenlik ve talepler</h2>
        <p>
          İletişim kayıtları rezervasyonu yürütmek, talebinizi yanıtlamak ve yasal yükümlülükleri yerine getirmek
          için gereken süreyle sınırlı tutulur. Size ait bir iletişim kaydı hakkında bilgi veya silme talebi için
          sayfanın altındaki e-posta ya da telefon kanalını kullanabilirsiniz.
        </p>
      </section>
      <section>
        <h2>Çerezler</h2>
        <p>Herkese açık sayfalardaki çerez kullanımı hakkında ayrıntı için <Link href="/cerez-politikasi">Çerez Politikası</Link> sayfasını inceleyin.</p>
      </section>
    </LegalPageShell>
  );
}
