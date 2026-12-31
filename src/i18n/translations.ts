import { Language, OrderStatus, ProductCategory } from '../types';

export const TRANSLATIONS: Record<
  Language,
  {
    categories: Record<ProductCategory, string>;
    orderStatuses: Record<OrderStatus, string>;
    nav: {
      shop: string;
      orders: string;
      chat: string;
      cart: string;
      account: string;
      profile: string;
      login: string;
      logout: string;
    };
    hero: {
      kicker: string;
      title: string;
      subtitle: string;
      browseCta: string;
      chatCta: string;
      freeDeliveryNote: string;
    };
    store: {
      searchPlaceholder: string;
      resultsCount: (n: number) => string;
      noResultsTitle: string;
      noResultsHint: string;
      clearFilters: string;
      startingFrom: string;
      selectSizeHint: string;
      viewDetails: string;
      inStock: (n: number) => string;
      material: string;
      sizeLabel: string;
      priceExactNote: string;
      quantityLabel: string;
      addToCart: string;
      buyNow: string;
      addedToast: string;
      floatingChat: string;
      collectionHeading: string;
    };
    cart: {
      title: string;
      emptyTitle: string;
      emptyHint: string;
      continueShopping: string;
      subtotal: string;
      delivery: string;
      free: string;
      total: string;
      shippingTitle: string;
      customerName: string;
      customerNamePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      address: string;
      addressPlaceholder: string;
      paymentMethod: string;
      cod: string;
      codDesc: string;
      digital: string;
      digitalDesc: string;
      selectAccountHint: string;
      copy: string;
      copied: string;
      receiptTitle: string;
      receiptHint: string;
      receiptRequired: string;
      uploadReceipt: string;
      removeReceipt: string;
      placeOrder: string;
      placing: string;
      orderSuccessTitle: string;
      orderSuccessDesc: (num: string) => string;
      viewOrders: string;
    };
    orders: {
      title: string;
      emptyTitle: string;
      emptyHint: string;
      loginPromptTitle: string;
      loginPromptDesc: string;
      liveUpdatesHint: string;
      orderNo: string;
      payment: string;
      receipt: string;
      itemsLabel: string;
      total: string;
      close: string;
    };
    auth: {
      loginTitle: string;
      signupTitle: string;
      forgotTitle: string;
      usernameTitle: string;
      subtitle: string;
      chatGateNotice: string;
      continueGoogle: string;
      orDivider: string;
      tabLogin: string;
      tabSignup: string;
      emailLabel: string;
      emailPlaceholder: string;
      passwordLabel: string;
      passwordPlaceholder: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      forgotLink: string;
      forgotDesc: string;
      sendResetEmailBtn: string;
      resetEmailSentTitle: string;
      resetEmailSentDesc: (email: string) => string;
      loginBtn: string;
      signupBtn: string;
      submittingBtn: string;
      usernameLabel: string;
      usernamePlaceholder: string;
      usernameHint: string;
      usernameAvailable: string;
      claimUsernameBtn: string;
      backBtn: string;
      backToLoginBtn: string;
    };
    profile: {
      title: string;
      subtitle: string;
      photoLabel: string;
      changePhoto: string;
      useGooglePhoto: string;
      removePhoto: string;
      photoHint: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      usernameLabel: string;
      usernamePlaceholder: string;
      usernameAvailable: string;
      bioLabel: string;
      bioPlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      addressLabel: string;
      addressPlaceholder: string;
      checkoutAutoFillHint: string;
      saveBtn: string;
      savedToast: string;
      cancelBtn: string;
      photoErrorInvalid: string;
      memberSince: string;
    };
    chat: {
      title: string;
      supportName: string;
      supportTag: string;
      searchPlaceholder: string;
      newGroup: string;
      createGroupTitle: string;
      groupNameLabel: string;
      groupNamePlaceholder: string;
      selectMembersLabel: string;
      createGroupBtn: string;
      memberSearchPlaceholder: string;
      noThreads: string;
      noMatches: string;
      startDm: string;
      messagePlaceholder: string;
      send: string;
      voiceCall: string;
      videoCall: string;
      online: string;
      shopSupportRole: string;
      membersCount: (n: number) => string;
      backToList: string;
      selectThreadPrompt: string;
    };
    call: {
      calling: string;
      connected: string;
      ended: string;
      voiceCall: string;
      videoCall: string;
      mute: string;
      unmute: string;
      camOn: string;
      camOff: string;
      endCall: string;
      previewFallback: string;
    };
    errors: {
      requiredName: string;
      invalidPhone: string;
      requiredAddress: string;
      receiptMissing: string;
      invalidEmail: string;
      shortPassword: string;
      userExists: string;
      userNotFound: string;
      wrongPassword: string;
      popupClosed: string;
      popupBlocked: string;
      missingInitialState: string;
      unauthorizedDomain: string;
      providerDisabled: string;
      tooManyRequests: string;
      networkError: string;
      authGeneric: string;
      usernameInvalid: string;
      usernameTaken: string;
      groupNameRequired: string;
      groupMemberRequired: string;
    };
    footer: {
      note: string;
      support: string;
      simulationNotice: string;
    };
  }
> = {
  mm: {
    categories: {
      all: 'အားလုံး',
      men: 'အမျိုးသား',
      women: 'အမျိုးသမီး',
      accessories: 'အသုံးအဆောင်',
    },
    orderStatuses: {
      pending: 'စောင့်ဆိုင်းဆဲ',
      confirmed: 'အတည်ပြုပြီး',
      preparing: 'ထုပ်ပိုးနေသည်',
      shipped: 'ပို့ဆောင်နေသည်',
      delivered: 'ပို့ဆောင်ပြီး',
    },
    nav: {
      shop: 'စျေးဆိုင်',
      orders: 'ကျွန်ုပ်၏အော်ဒါများ',
      chat: 'စကားပြောခန်း',
      cart: 'စျေးခြင်းတောင်း',
      account: 'အကောင့်',
      profile: 'ကျွန်ုပ်၏ ပရိုဖိုင်',
      login: 'အကောင့်ဝင်ရန်',
      logout: 'အကောင့်မှ ထွက်မည်',
    },
    hero: {
      kicker: '၂၀၂၆ စုစည်းမှု အသစ်',
      title: 'ရိုးရှင်းခန့်ညားသော နေ့စဉ်ဝတ် ဒီဇိုင်းများ',
      subtitle:
        'ဆိုဒ်အလိုက် (S / M / L / XL) တိကျသော MMK စျေးနှုန်းများဖြင့် လွယ်ကူစွာ မှာယူနိုင်ပြီး ဆိုင်ရှင်နှင့် တိုက်ရိုက် ဆွေးနွေးမေးမြန်းနိုင်ပါသည်။',
      browseCta: 'ပစ္စည်းများ ကြည့်ရှုရန်',
      chatCta: 'ဆိုင်ရှင်ကို မေးမြန်းရန်',
      freeDeliveryNote: '၉၅,၀၀၀ ကျပ်နှင့်အထက် အခမဲ့ ပို့ဆောင်ပေးသည်',
    },
    store: {
      searchPlaceholder: 'ပစ္စည်းအမည် ရှာဖွေရန်...',
      resultsCount: (n) => `ပစ္စည်း ${n} မျိုး`,
      noResultsTitle: 'ရှာဖွေမှုနှင့် ကိုက်ညီသော ပစ္စည်း မတွေ့ပါ',
      noResultsHint: 'အခြား စကားလုံး (သို့) အမျိုးအစားဖြင့် ပြန်လည် ရှာဖွေကြည့်ပါ။',
      clearFilters: 'ရှာဖွေမှု ဖျက်ရန်',
      startingFrom: 'စျေးနှုန်း',
      selectSizeHint: 'ဆိုဒ်ရွေးပါ',
      viewDetails: 'အသေးစိတ်ကြည့်ရန်',
      inStock: (n) => `လက်ကျန် ${n} ထည်`,
      material: 'အထည်အမျိုးအစား',
      sizeLabel: 'ဆိုဒ် ရွေးချယ်ရန်',
      priceExactNote: 'ဆိုဒ်အလိုက် အတိအကျ MMK စျေးနှုန်း',
      quantityLabel: 'အရေအတွက်',
      addToCart: 'ခြင်းတောင်းထဲထည့်မည်',
      buyNow: 'ချက်ချင်းဝယ်မည်',
      addedToast: 'စျေးခြင်းတောင်းထဲသို့ ထည့်သွင်းပြီးပါပြီ။',
      floatingChat: 'ဆိုင်ရှင်ကို မေးမြန်းရန်',
      collectionHeading: 'ရွေးချယ်ထားသော ပစ္စည်းများ',
    },
    cart: {
      title: 'စျေးခြင်းတောင်း နှင့် ငွေရှင်းခြင်း',
      emptyTitle: 'စျေးခြင်းတောင်း အလွတ်ဖြစ်နေပါသည်',
      emptyHint: 'နှစ်သက်ရာ ပစ္စည်းနှင့် ဆိုဒ်ကို ရွေးချယ်ပြီး ထည့်သွင်းနိုင်ပါသည်။',
      continueShopping: 'ဆက်လက်ကြည့်ရှုမည်',
      subtotal: 'ပစ္စည်းတန်ဖိုး',
      delivery: 'ပို့ဆောင်ခ',
      free: 'အခမဲ့',
      total: 'စုစုပေါင်း',
      shippingTitle: 'ပို့ဆောင်ရမည့် အချက်အလက်',
      customerName: 'ဝယ်သူအမည်',
      customerNamePlaceholder: 'ဥပမာ - အေးချမ်းမေ',
      phone: 'ဖုန်းနံပါတ်',
      phonePlaceholder: '+959 ...',
      address: 'လိပ်စာအပြည့်အစုံ',
      addressPlaceholder: 'မြို့နယ်၊ ရပ်ကွက်၊ လမ်းနှင့် အိမ်နံပါတ်',
      paymentMethod: 'ငွေပေးချေမှု နည်းလမ်း',
      cod: 'အိမ်ရောက်ငွေချေ (COD)',
      codDesc: 'ပစ္စည်းလက်ခံရရှိမှ ငွေသားဖြင့် ပေးချေပါ',
      digital: 'ဒစ်ဂျစ်တယ် ငွေပေးချေမှု',
      digitalDesc: 'KBZPay / WavePay / AYA Pay / CB Pay',
      selectAccountHint: 'အောက်ပါ အကောင့်တစ်ခုသို့ ငွေလွှဲပြီး ငွေလွှဲပြေစာ ပုံတင်ပေးပါ',
      copy: 'ကူးယူမည်',
      copied: 'ကူးပြီး',
      receiptTitle: 'ငွေလွှဲပြေစာ (Screenshot)',
      receiptHint: 'ငွေပေးချေမှု ပြီးစီးကြောင်း ပုံတင်ရန် မဖြစ်မနေ လိုအပ်ပါသည်',
      receiptRequired: 'မဖြစ်မနေ တင်ရန်',
      uploadReceipt: 'ငွေလွှဲပြေစာ ပုံရွေးပါ',
      removeReceipt: 'ပုံဖယ်ရှားမည်',
      placeOrder: 'အော်ဒါတင်မည်',
      placing: 'အော်ဒါတင်နေသည်...',
      orderSuccessTitle: 'အော်ဒါ အောင်မြင်စွာ တင်ပြီးပါပြီ',
      orderSuccessDesc: (num) => `အော်ဒါနံပါတ် #${num} ကို ကျွန်ုပ်၏အော်ဒါများတွင် တိုက်ရိုက် ကြည့်ရှုနိုင်ပါသည်။`,
      viewOrders: 'ကျွန်ုပ်၏အော်ဒါများ ကြည့်ရန်',
    },
    orders: {
      title: 'ကျွန်ုပ်၏အော်ဒါများ',
      emptyTitle: 'မှာယူထားသော အော်ဒါ မရှိသေးပါ',
      emptyHint: 'သင်၏ ပထမဆုံး အော်ဒါတင်ပြီးသည်နှင့် ဤနေရာတွင် အမြဲတမ်း သိမ်းဆည်းဖော်ပြပေးပါမည်။',
      loginPromptTitle: 'အော်ဒါမှတ်တမ်း ကြည့်ရှုရန် အကောင့်ဝင်ပါ',
      loginPromptDesc: 'ယခင်နှင့် လက်ရှိအော်ဒါများ၏ အခြေအနေကို တိုက်ရိုက်ကြည့်ရှုရန် အကောင့်ဝင်ပေးပါ။',
      liveUpdatesHint: 'အော်ဒါအခြေအနေကို အချိန်နှင့်တပြေးညီ ပြသနေပါသည်',
      orderNo: 'အော်ဒါနံပါတ်',
      payment: 'ငွေပေးချေမှု',
      receipt: 'ငွေလွှဲပြေစာ',
      itemsLabel: 'မှာယူထားသော ပစ္စည်းများ',
      total: 'စုစုပေါင်း',
      close: 'ပိတ်မည်',
    },
    auth: {
      loginTitle: 'အကောင့်ဝင်ရန်',
      signupTitle: 'အကောင့်အသစ် ဖွင့်ရန်',
      forgotTitle: 'စကားဝှက် ပြန်ယူရန်',
      usernameTitle: '@username သတ်မှတ်ရန်',
      subtitle: 'စျေးဝယ်ခြင်း၊ အော်ဒါမှတ်တမ်းနှင့် စကားပြောခန်းများကို အသုံးပြုရန် Firebase အကောင့်ဖြင့် ဝင်ရောက်ပါ',
      chatGateNotice: 'ဆိုင်ရှင် (သို့) သူငယ်ချင်းများနှင့် စကားပြောရန် အရင် အကောင့်ဝင်ပေးပါ။',
      continueGoogle: 'Google ဖြင့် ဆက်လက်ဝင်ရောက်မည်',
      orDivider: 'သို့မဟုတ်',
      tabLogin: 'အကောင့်ဝင်မည်',
      tabSignup: 'အကောင့်ဖွင့်မည်',
      emailLabel: 'Email လိပ်စာ',
      emailPlaceholder: 'name@gmail.com',
      passwordLabel: 'စကားဝှက်',
      passwordPlaceholder: 'အနည်းဆုံး ၆ လုံး',
      fullNameLabel: 'အမည်',
      fullNamePlaceholder: 'သင်၏ အမည်အပြည့်အစုံ',
      forgotLink: 'စကားဝှက် မေ့နေပါသလား?',
      forgotDesc: 'သင်၏ အကောင့် Email ကို ထည့်ပေးပါ။ စကားဝှက် ပြန်သတ်မှတ်ရန် လင့်ခ်ကို Email ထဲသို့ ပို့ပေးပါမည်။',
      sendResetEmailBtn: 'Reset Link ပို့မည်',
      resetEmailSentTitle: 'Reset Link ပို့ပြီးပါပြီ',
      resetEmailSentDesc: (email) =>
        `${email} သို့ စကားဝှက် ပြန်သတ်မှတ်ရန် လင့်ခ်ကို ပို့ပေးလိုက်ပါပြီ။ Inbox (သို့) Spam ဖိုင်ကို စစ်ဆေးပါ။`,
      loginBtn: 'အကောင့်ဝင်မည်',
      signupBtn: 'အကောင့်အသစ် ဖွင့်မည်',
      submittingBtn: 'လုပ်ဆောင်နေပါသည်...',
      usernameLabel: 'ထူးခြားသော @username',
      usernamePlaceholder: 'my_username',
      usernameHint: 'အင်္ဂလိပ်အက္ခရာ၊ ဂဏန်းနှင့် underscore (_) ၃–၂၀ လုံး အသုံးပြုနိုင်ပါသည်။',
      usernameAvailable: 'ဤ @username ကို အသုံးပြုနိုင်ပါသည်',
      claimUsernameBtn: 'အတည်ပြုပြီး ဆက်သွားမည်',
      backBtn: 'နောက်သို့',
      backToLoginBtn: 'အကောင့်ဝင်ခြင်းသို့ ပြန်သွားမည်',
    },
    profile: {
      title: 'ကျွန်ုပ်၏ ပရိုဖိုင်',
      subtitle: 'ပရိုဖိုင်ပုံ၊ အမည်၊ @username နှင့် ပို့ဆောင်ရေး အချက်အလက်များကို ပြင်ဆင်သိမ်းဆည်းနိုင်ပါသည်။',
      photoLabel: 'ပရိုဖိုင်ပုံ',
      changePhoto: 'ပရိုဖိုင်ပုံ ပြောင်းလဲရန်',
      useGooglePhoto: 'Google ပုံ ပြန်သုံးရန်',
      removePhoto: 'ပုံဖယ်ရှားရန်',
      photoHint: 'JPG, PNG သို့မဟုတ် WebP ပုံရွေးချယ်ပါ (အလိုအလျောက် အရွယ်အစားညှိပေးပါမည်)',
      fullNameLabel: 'အမည်အပြည့်အစုံ',
      fullNamePlaceholder: 'သင်၏ အမည်အပြည့်အစုံ',
      usernameLabel: 'ထူးခြားသော @username',
      usernamePlaceholder: 'my_username',
      usernameAvailable: 'ဤ @username ကို အသုံးပြုနိုင်ပါသည်',
      bioLabel: 'ကိုယ်ရေးအကျဉ်း (Bio)',
      bioPlaceholder: 'မိမိအကြောင်း အနည်းငယ် ရေးသားနိုင်ပါသည်...',
      phoneLabel: 'ဖုန်းနံပါတ်',
      phonePlaceholder: '+959 ...',
      addressLabel: 'ပုံမှန်ပို့ဆောင်ရမည့် လိပ်စာ',
      addressPlaceholder: 'မြို့နယ်၊ ရပ်ကွက်၊ လမ်းနှင့် အိမ်နံပါတ်',
      checkoutAutoFillHint: 'စျေးဝယ်ခြင်းတောင်းမှ အော်ဒါတင်ရာတွင် ဤဖုန်းနှင့် လိပ်စာကို အလိုအလျောက် ဖြည့်ပေးပါမည်။',
      saveBtn: 'အချက်အလက်များ သိမ်းဆည်းမည်',
      savedToast: 'ပရိုဖိုင် အချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ။',
      cancelBtn: 'ပယ်ဖျက်မည်',
      photoErrorInvalid: 'မှန်ကန်သော ပုံဖိုင် (Image) ရွေးချယ်ပေးပါ။',
      memberSince: 'အဖွဲ့ဝင်ရက်စွဲ',
    },
    chat: {
      title: 'စကားပြောဆိုမှု စာရင်း',
      supportName: 'Mandalay Atelier Support',
      supportTag: 'ဆိုင်ရှင် အကူအညီ',
      searchPlaceholder: '@username ဖြင့် သူငယ်ချင်းရှာဖွေရန်...',
      newGroup: '+ Group အသစ်ဖွဲ့ရန်',
      createGroupTitle: 'သီးသန့် Group အသစ်ဖွဲ့ရန်',
      groupNameLabel: 'Group အမည်',
      groupNamePlaceholder: 'ဥပမာ - ရန်ကုန် ဖက်ရှင်မိတ်ဆွေများ',
      selectMembersLabel: '@username ဖြင့် အဖွဲ့ဝင် ရွေးချယ်ရန်',
      createGroupBtn: 'Group ဖန်တီးမည်',
      memberSearchPlaceholder: 'အဖွဲ့ဝင် @username ရှာရန်...',
      noThreads:
        'စကားပြောထားသူ မရှိသေးပါ။ အပေါ်ရှိ Search bar တွင် @username ရိုက်ထည့်၍ သူငယ်ချင်းရှာဖွေပါ',
      noMatches: 'ကိုက်ညီသော @username မတွေ့ပါ',
      startDm: 'စကားစပြောမည်',
      messagePlaceholder: 'စာရိုက်ပါ...',
      send: 'ပို့မည်',
      voiceCall: 'အသံခေါ်ဆိုမှု',
      videoCall: 'ဗီဒီယိုခေါ်ဆိုမှု',
      online: 'အွန်လိုင်း',
      shopSupportRole: 'ဆိုင်ရှင် / အော်ဒါအကူအညီ',
      membersCount: (n) => `အဖွဲ့ဝင် ${n} ဦး`,
      backToList: 'စာရင်းသို့',
      selectThreadPrompt: 'ဘယ်ဘက်မှ စကားပြောခန်းတစ်ခုကို ရွေးချယ်ပါ',
    },
    call: {
      calling: 'ခေါ်ဆိုနေသည်...',
      connected: 'ချိတ်ဆက်ပြီး',
      ended: 'ဖုန်းချပြီးပါပြီ',
      voiceCall: 'အသံခေါ်ဆိုမှု',
      videoCall: 'ဗီဒီယိုခေါ်ဆိုမှု',
      mute: 'အသံပိတ်',
      unmute: 'အသံဖွင့်',
      camOn: 'ကင်မရာဖွင့်',
      camOff: 'ကင်မရာပိတ်',
      endCall: 'ဖုန်းချမည်',
      previewFallback: 'ကင်မရာအကြိုကြည့်ရှုမှု (Preview)',
    },
    errors: {
      requiredName: 'ဝယ်သူအမည် ထည့်ပေးပါ။',
      invalidPhone: 'မှန်ကန်သော မြန်မာဖုန်းနံပါတ် (+959... / 09...) ထည့်ပေးပါ။',
      requiredAddress: 'ပို့ဆောင်ရမည့် လိပ်စာအပြည့်အစုံ ထည့်ပေးပါ။',
      receiptMissing: 'ဒစ်ဂျစ်တယ် ငွေပေးချေမှုအတွက် ငွေလွှဲပြေစာ ပုံတင်ရန် မဖြစ်မနေ လိုအပ်ပါသည်။',
      invalidEmail: 'မှန်ကန်သော Email လိပ်စာ ထည့်ပေးပါ။',
      shortPassword: 'စကားဝှက်သည် အနည်းဆုံး ၆ လုံး ရှိရပါမည်။',
      userExists: 'ဤ Email ဖြင့် အကောင့်ဖွင့်ထားပြီးသား ဖြစ်ပါသည်။',
      userNotFound: 'ဤ Email နှင့် ကိုက်ညီသော အကောင့်ကို မတွေ့ရှိပါ။',
      wrongPassword: 'Email သို့မဟုတ် စကားဝှက် မမှန်ကန်ပါ။',
      popupClosed: 'Google အကောင့်ဝင်ရောက်မှု Popup ကို ပိတ်လိုက်ပါသည်။',
      popupBlocked: 'ဘရောက်ဇာမှ Popup ကို ပိတ်ထားပါသည်။ Popup ခွင့်ပြုပြီး ပြန်လည်ကြိုးစားပါ။',
      missingInitialState: 'ဤမိုဘိုင်းဘရောက်ဇာ၏ Storage ကန့်သတ်ချက်ကြောင့် Google Popup မအောင်မြင်ပါ။ Chrome / Safari တွင် တိုက်ရိုက်ဖွင့်ပါ (သို့) Email/Password ဖြင့် ဝင်ရောက်ပါ။',
      unauthorizedDomain: 'ဤ Domain ကို Firebase Authentication Authorized domains စာရင်းထဲ ထည့်ရန် လိုအပ်ပါသည်။',
      providerDisabled: 'Firebase Console တွင် ဤ Sign-in method ကို အရင် ဖွင့်ပေးပါ။',
      tooManyRequests: 'အကြိမ်အရေအတွက် များနေပါသည်။ ခေတ္တစောင့်ပြီး ပြန်လည်ကြိုးစားပါ။',
      networkError: 'အင်တာနက် ချိတ်ဆက်မှု အခက်အခဲရှိနေပါသည်။ ပြန်လည်ကြိုးစားပါ။',
      authGeneric: 'အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ။ ပြန်လည်ကြိုးစားပါ။',
      usernameInvalid: '@username သည် ၃–၂၀ လုံး (a-z, 0-9, _) သာ ဖြစ်ရပါမည်။',
      usernameTaken: 'ဤ @username ကို အခြားသူ အသုံးပြုနေပြီး ဖြစ်ပါသည်။ အခြားတစ်ခု ရွေးချယ်ပါ။',
      groupNameRequired: 'Group အမည် ထည့်ပေးပါ။',
      groupMemberRequired: 'အနည်းဆုံး အဖွဲ့ဝင် ၁ ဦး ရွေးချယ်ပေးပါ။',
    },
    footer: {
      note: '© 2026 Mandalay Atelier · Customer Storefront',
      support: 'အကူအညီ',
      simulationNotice: 'Firebase Preview Simulation Mode',
    },
  },
  en: {
    categories: {
      all: 'All',
      men: 'Men',
      women: 'Women',
      accessories: 'Accessories',
    },
    orderStatuses: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      shipped: 'Shipped',
      delivered: 'Delivered',
    },
    nav: {
      shop: 'Shop',
      orders: 'My Orders',
      chat: 'Chat',
      cart: 'Cart',
      account: 'Account',
      profile: 'My Profile',
      login: 'Sign In',
      logout: 'Logout',
    },
    hero: {
      kicker: '2026 Collection',
      title: 'Refined daily essentials, tailored with precision',
      subtitle:
        'Select your exact size (S / M / L / XL) for live MMK pricing, pay via COD or local digital wallets, and chat directly with our team.',
      browseCta: 'Shop Collection',
      chatCta: 'Chat with Shop',
      freeDeliveryNote: 'Free delivery over 95,000 MMK',
    },
    store: {
      searchPlaceholder: 'Search products...',
      resultsCount: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
      noResultsTitle: 'No products match your search',
      noResultsHint: 'Try a different keyword or switch back to All categories.',
      clearFilters: 'Clear filters',
      startingFrom: 'From',
      selectSizeHint: 'Pick size',
      viewDetails: 'View details',
      inStock: (n) => `${n} in stock`,
      material: 'Material',
      sizeLabel: 'Select Size',
      priceExactNote: 'Exact MMK price by selected size',
      quantityLabel: 'Quantity',
      addToCart: 'Add to Cart',
      buyNow: 'Buy Now',
      addedToast: 'Added to your cart.',
      floatingChat: 'Chat with Shop',
      collectionHeading: 'Featured Collection',
    },
    cart: {
      title: 'Cart & Checkout',
      emptyTitle: 'Your cart is empty',
      emptyHint: 'Choose a product and size to begin your order.',
      continueShopping: 'Continue Shopping',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      free: 'Free',
      total: 'Total',
      shippingTitle: 'Delivery Details',
      customerName: 'Customer Name',
      customerNamePlaceholder: 'e.g. Aye Chan May',
      phone: 'Phone Number',
      phonePlaceholder: '+959 ...',
      address: 'Delivery Address',
      addressPlaceholder: 'Township, ward, street, and house number',
      paymentMethod: 'Payment Method',
      cod: 'Cash on Delivery',
      codDesc: 'Pay cash when your parcel arrives',
      digital: 'Digital Payment',
      digitalDesc: 'KBZPay / WavePay / AYA Pay / CB Pay',
      selectAccountHint: 'Transfer to any active account below and upload your receipt screenshot',
      copy: 'Copy',
      copied: 'Copied',
      receiptTitle: 'Payment Screenshot',
      receiptHint: 'Required before placing a digital payment order',
      receiptRequired: 'Required',
      uploadReceipt: 'Upload screenshot',
      removeReceipt: 'Remove image',
      placeOrder: 'Place Order',
      placing: 'Placing order...',
      orderSuccessTitle: 'Order placed successfully',
      orderSuccessDesc: (num) => `Track order #${num} live inside My Orders anytime.`,
      viewOrders: 'View My Orders',
    },
    orders: {
      title: 'My Orders',
      emptyTitle: 'No orders yet',
      emptyHint: 'Every order you place is saved permanently here with live status updates.',
      loginPromptTitle: 'Sign in to view your orders',
      loginPromptDesc: 'Track past and active orders with live status updates.',
      liveUpdatesHint: 'Status updates sync automatically',
      orderNo: 'Order',
      payment: 'Payment',
      receipt: 'Receipt',
      itemsLabel: 'Items',
      total: 'Total',
      close: 'Close',
    },
    auth: {
      loginTitle: 'Sign in',
      signupTitle: 'Create account',
      forgotTitle: 'Reset password',
      usernameTitle: 'Choose your @username',
      subtitle: 'Sign in with Firebase Auth to access your orders, @username profile, and chat.',
      chatGateNotice: 'Please sign in first to chat with the shop or your friends.',
      continueGoogle: 'Continue with Google',
      orDivider: 'or',
      tabLogin: 'Sign In',
      tabSignup: 'Sign Up',
      emailLabel: 'Email address',
      emailPlaceholder: 'name@gmail.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Your full name',
      forgotLink: 'Forgot password?',
      forgotDesc: 'Enter your account email address and we will send you a password reset link.',
      sendResetEmailBtn: 'Send Reset Link',
      resetEmailSentTitle: 'Reset email sent',
      resetEmailSentDesc: (email) =>
        `We sent a password reset link to ${email}. Please check your inbox or spam folder.`,
      loginBtn: 'Sign In',
      signupBtn: 'Create Account',
      submittingBtn: 'Please wait...',
      usernameLabel: 'Unique @username',
      usernamePlaceholder: 'my_username',
      usernameHint: '3–20 lowercase letters, numbers, or underscores. Duplicates are prevented.',
      usernameAvailable: 'This @username is available',
      claimUsernameBtn: 'Save & Continue',
      backBtn: 'Back',
      backToLoginBtn: 'Back to Sign In',
    },
    profile: {
      title: 'My Profile',
      subtitle: 'Update your photo, name, unique @username, bio, and default delivery details.',
      photoLabel: 'Profile Picture',
      changePhoto: 'Upload Photo',
      useGooglePhoto: 'Use Google Photo',
      removePhoto: 'Remove',
      photoHint: 'Choose a JPG, PNG, or WebP image (auto-cropped and compressed for fast saving).',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Your full name',
      usernameLabel: 'Unique @username',
      usernamePlaceholder: 'my_username',
      usernameAvailable: 'Available',
      bioLabel: 'Bio',
      bioPlaceholder: 'Write a short bio about yourself...',
      phoneLabel: 'Phone Number',
      phonePlaceholder: '+959 ...',
      addressLabel: 'Default Delivery Address',
      addressPlaceholder: 'Township, street, and house number',
      checkoutAutoFillHint: 'Auto-filled automatically when checking out from your Shopping Cart.',
      saveBtn: 'Save Profile',
      savedToast: 'Profile saved successfully.',
      cancelBtn: 'Cancel',
      photoErrorInvalid: 'Please select a valid image file.',
      memberSince: 'Member since',
    },
    chat: {
      title: 'Chats',
      supportName: 'Mandalay Atelier Support',
      supportTag: 'Shop Support',
      searchPlaceholder: 'Search by @username...',
      newGroup: '+ New Group',
      createGroupTitle: 'Create Private Group',
      groupNameLabel: 'Group Name',
      groupNamePlaceholder: 'e.g. Yangon Style Club',
      selectMembersLabel: 'Add members by @username',
      createGroupBtn: 'Create Group',
      memberSearchPlaceholder: 'Filter members by @username...',
      noThreads: 'No chats yet. Search a @username above to start chatting.',
      noMatches: 'No matching @username found',
      startDm: 'Message',
      messagePlaceholder: 'Write a message...',
      send: 'Send',
      voiceCall: 'Voice Call',
      videoCall: 'Video Call',
      online: 'Online',
      shopSupportRole: 'Official Shop Support',
      membersCount: (n) => `${n} members`,
      backToList: 'Chats',
      selectThreadPrompt: 'Select a conversation to start messaging',
    },
    call: {
      calling: 'Calling...',
      connected: 'Connected',
      ended: 'Call ended',
      voiceCall: 'Voice Call',
      videoCall: 'Video Call',
      mute: 'Mute',
      unmute: 'Unmute',
      camOn: 'Camera On',
      camOff: 'Camera Off',
      endCall: 'End Call',
      previewFallback: 'WebRTC Preview Ready',
    },
    errors: {
      requiredName: 'Please enter customer name.',
      invalidPhone: 'Enter a valid Myanmar phone (+959... or 09...).',
      requiredAddress: 'Please enter a full delivery address.',
      receiptMissing: 'Please upload a payment screenshot before placing a digital payment order.',
      invalidEmail: 'Please enter a valid email address.',
      shortPassword: 'Password must be at least 6 characters.',
      userExists: 'An account with this email already exists.',
      userNotFound: 'No account found with this email address.',
      wrongPassword: 'Invalid email or password.',
      popupClosed: 'The Google sign-in popup was closed before completing.',
      popupBlocked: 'Popup was blocked by your browser. Please allow popups and try again.',
      missingInitialState: 'Your mobile browser blocked session state for the Google popup. Open this page in Chrome or Safari directly, or sign in with Email/Password.',
      unauthorizedDomain: 'Add this domain to Firebase Console -> Authentication -> Authorized domains.',
      providerDisabled: 'Enable this sign-in provider in Firebase Console -> Authentication.',
      tooManyRequests: 'Too many attempts. Please wait a moment and try again.',
      networkError: 'Network error. Please check your connection and try again.',
      authGeneric: 'Authentication failed. Please try again.',
      usernameInvalid: 'Username must be 3–20 chars (letters, numbers, underscore).',
      usernameTaken: 'This @username is already taken. Please pick another.',
      groupNameRequired: 'Please enter a group name.',
      groupMemberRequired: 'Select at least 1 member.',
    },
    footer: {
      note: '© 2026 Mandalay Atelier · Customer Storefront',
      support: 'Support',
      simulationNotice: 'Firebase Preview Simulation Mode',
    },
  },
};
