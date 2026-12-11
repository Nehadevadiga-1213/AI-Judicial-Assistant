const MOCK_ANALYSIS = {
  lawyer: {
    title: "Lawyer Dashboard — Legal Brief & Statutes",
    points: [
      {
        text: "Petitioner challenged the lower court order on grounds of lack of procedural notice and misapplication of penal provisions.",
        page: 2,
        quote: "The appellant contended that mandatory prior notice was not served before passing the impugned order."
      },
      {
        text: "Court examined whether dishonest intention existed from the inception of the transaction.",
        page: 4,
        quote: "Mere breach of contract does not automatically attract criminal liability absent fraudulent intent at inception."
      }
    ],
    statutes: [
      { old_law: "IPC Sec. 420", new_law: "BNS Sec. 318(4)", note: "Cheating & dishonestly inducing delivery of property" },
      { old_law: "CrPC Sec. 482", new_law: "BNSS Sec. 528", note: "Inherent powers of the High Court" }
    ]
  },
  student: {
    title: "Student Dashboard — Case Notes & Ratio",
    points: [
      {
        text: "Core Principle (Ratio): Civil contract disputes should not be converted into criminal prosecution without proof of initial deception.",
        page: 4,
        quote: "Mere breach of contract does not automatically attract criminal liability absent fraudulent intent at inception."
      },
      {
        text: "Exam Takeaway: Distinguish between civil remedy and criminal cheating when analyzing commercial agreements.",
        page: 5,
        quote: "The dispute is predominantly civil in nature and better adjudicated before a competent civil forum."
      }
    ]
  },
  citizen: {
    title: "Citizen Dashboard — Plain Language Summary",
    translations: {
      en: [
        {
          text: "The court ruled that your disagreement is a civil matter rather than a crime, and sent it back for proper review.",
          page: 5,
          quote: "The dispute is predominantly civil in nature and better adjudicated before a competent civil forum."
        }
      ],
      kn: [
        {
          text: "ಈ ವಿವಾದವು ಅಪರಾಧಕ್ಕಿಂತ ಹೆಚ್ಚಾಗಿ ಸಿವಿಲ್ ಸ್ವರೂಪದ್ದಾಗಿದೆ ಎಂದು ನ್ಯಾಯಾಲಯ ತಿಳಿಸಿ, ಸೂಕ್ತ ವಿಚಾರಣೆಗೆ ಕಳುಹಿಸಿದೆ.",
          page: 5,
          quote: "The dispute is predominantly civil in nature and better adjudicated before a competent civil forum."
        }
      ],
      hi: [
        {
          text: "अदालत ने माना कि यह मामला आपराधिक नहीं बल्कि दीवानी (सिविल) प्रकृति का है और उचित सुनवाई के लिए भेजा गया है।",
          page: 5,
          quote: "The dispute is predominantly civil in nature and better adjudicated before a competent civil forum."
        }
      ],
      ta: [
        {
          text: "இது குற்றவியல் வழக்காக இல்லாமல் குடிமையியல் (சிவில்) தன்மை கொண்டது என நீதிமன்றம் தெரிவித்து உரிய விசாரணைக்கு அனுப்பியுள்ளது.",
          page: 5,
          quote: "The dispute is predominantly civil in nature and better adjudicated before a competent civil forum."
        }
      ]
    }
  }
};