export type LegalDocId = 'kvkk' | 'privacy' | 'terms';

export const LEGAL_VERSION = '2026.1';

export interface LegalDocument {
  id: LegalDocId;
  title: string;
  updatedAtLabel: string;
  sections: { heading: string; body: string }[];
}

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocument> = {
  kvkk: {
    id: 'kvkk',
    title: 'KVKK Aydınlatma Metni',
    updatedAtLabel: 'Sürüm 2026.1 · 6698 Sayılı Kanun',
    sections: [
      {
        heading: '1. Veri Sorumlusu',
        body: 'Gökyüzü Mektupları uygulaması kapsamında kişisel verileriniz, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu sıfatıyla uygulama işletmecisi tarafından aşağıda açıklanan amaçlar ve sınırlar dahilinde işlenmektedir.',
      },
      {
        heading: '2. İşlenen Kişisel Veriler',
        body: 'Kimlik doğrulama için Google hesabınıza bağlı benzersiz kullanıcı kimliği (UID) ve doğrulanmış e-posta bilgisi; uygulama içi deneyiminiz için seçtiğiniz @rumuz, imza notunuz, yazdığınız mektup ve sohbet içerikleri, günlük açma hakkı/kota sayacınız, engellediğiniz rumuzlar, güvenlik şikayet kayıtlarınız ile yasal onay tarih/sürüm bilginiz işlenmektedir.',
      },
      {
        heading: '3. İşleme Amaçları ve Hukuki Sebep',
        body: 'Verileriniz; hesap oluşturma ve kimlik doğrulama, rastgele mektup eşleştirme ve 7 günlük mektuplaşma sürecinin yürütülmesi, topluluk güvenliği ile kötüye kullanımın önlenmesi (KVKK m.5/2-c sözleşmenin kurulması/ifası ve m.5/2-f meşru menfaat) ve açık rızanıza dayalı profil tercihlerinin saklanması amaçlarıyla işlenir.',
      },
      {
        heading: '4. Veri Aktarımı ve Saklama Süresi',
        body: 'Verileriniz yalnızca uygulamanın teknik çalışması amacıyla Google Firebase (Authentication ve Cloud Firestore) bulut altyapısında şifreli bağlantılar üzerinden barındırılır. Hesabınızı Profil sekmesinden sildiğinizde kullanıcı profiliniz, rumuz kaydınız ve özel arşivinize ait veriler sistemden kaldırılır.',
      },
      {
        heading: '5. KVKK Madde 11 Kapsamındaki Haklarınız',
        body: 'KVKK’nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, verilerinizi JSON formatında dışa aktarma, yanlış verilerin düzeltilmesini isteme ve hesabınızı/verilerinizi kalıcı olarak silme haklarına sahipsiniz. Profil > Veri Hakları bölümünden bu işlemleri doğrudan gerçekleştirebilirsiniz.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Gizlilik Politikası ve Çerez Bildirimi',
    updatedAtLabel: 'Sürüm 2026.1 · Son güncelleme 2026',
    sections: [
      {
        heading: '1. Anonim Rumuz İlkesi',
        body: 'Gökyüzü Mektupları’nda diğer kullanıcılar yalnızca sizin seçtiğiniz @rumuz bilgisini görür. Google hesabınızdaki gerçek adınız, e-posta adresiniz veya profil fotoğrafınız diğer kullanıcılara veya genel mektup havuzuna hiçbir şekilde açılmaz.',
      },
      {
        heading: '2. Mektup ve Sohbet Gizliliği',
        body: 'Genel gökyüzüne bıraktığınız rastgele mektuplar yalnızca açan kişi tarafından okunur. İki kullanıcı arasında başlayan 7 günlük mektuplaşma ve 7. gün sonrasında açılan doğrudan sohbet kayıtlarına yalnızca o iletişimin iki tarafı erişebilir.',
      },
      {
        heading: '3. Çerezler ve Yerel Depolama (PWA)',
        body: 'Uygulama; reklam veya üçüncü taraf izleme çerezi kullanmaz. Yalnızca Google oturum durumunuzun korunması ve mobil cihazlarda çevrimdışı önbellekleme (Service Worker / IndexedDB) için zorunlu tarayıcı depolama mekanizmaları kullanılır.',
      },
      {
        heading: '4. Veri Satışı ve Üçüncü Taraflar',
        body: 'Kullanıcı mektupları, e-posta adresleri veya davranışsal veriler hiçbir koşulda üçüncü taraf reklam ağlarına satılmaz veya pazarlama amacıyla paylaşılmaz.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Kullanım Koşulları ve Topluluk Kuralları',
    updatedAtLabel: 'Sürüm 2026.1 · Zorunlu Uyum',
    sections: [
      {
        heading: '1. Yaş Sınırı (18+)',
        body: 'Gökyüzü Mektupları yalnızca 18 yaş ve üzeri bireylerin kullanımına yöneliktir. Kayıt sırasında 18 yaşından büyük olduğunuzu beyan etmeniz zorunludur.',
      },
      {
        heading: '2. Yasaklı İçerik ve Davranışlar',
        body: 'Mektuplarda ve doğrudan sohbetlerde; tehdit, taciz, nefret söylemi, cinsel içerik, kendine zarar verme teşviki, dolandırıcılık, spam/reklam ve başkalarına ait kişisel veri (telefon numarası, açık adres, T.C. kimlik no vb.) paylaşımı kesinlikle yasaktır.',
      },
      {
        heading: '3. 7 Günlük Mektuplaşma Kuralı',
        body: 'Rastgele açılan bir mektuba karşılık verdiğinizde gönderenle 7 günlük mektuplaşma süreci başlar. 7 günlük karşılıklı etkileşim tamamlanmadan anlık sohbet kanalı açılmaz. Kullanıcılar diledikleri an karşı tarafı engelleyebilir veya şikayet edebilir.',
      },
      {
        heading: '4. Moderasyon ve Hesap Sonlandırma',
        body: 'Topluluk kurallarını ihlal eden veya hakkında şikayet bildirimi oluşan içerikler incelenebilir ve ilgili hesabın platforma erişimi kısıtlanabilir. Kullanıcılar istedikleri zaman kendi hesaplarını kalıcı olarak silebilir.',
      },
    ],
  },
};
