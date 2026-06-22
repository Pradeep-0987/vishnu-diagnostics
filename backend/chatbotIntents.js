module.exports = {
  intents: [
    {
      name: 'GREETING',
      keywords: ['hi', 'hello', 'hey', 'hlo', 'hii', 'good morning', 'good afternoon', 'good evening', 'namaste'],
      response: 'Hello! I am Vishnu Bot. I can help you with test booking, available tests, reports, timings, and support. What would you like to know?'
    },
    {
      name: 'THANKS_BYE',
      keywords: ['thanks', 'thank you', 'thankyou', 'thx', 'bye', 'goodbye', 'see you', 'ok thanks'],
      response: "You're welcome! Let me know if you need help with booking, tests, or reports."
    },
    {
      name: 'BOOKING',
      keywords: ['book', 'booking', 'book test', 'schedule', 'appointment', 'reserve', 'test booking'],
      response: 'To book a test, go to the Book a Test section, choose your required test(s), select date and time, and confirm your booking.'
    },
    {
      name: 'TESTS_SERVICES',
      keywords: ['test', 'tests', 'scan', 'blood test', 'diagnostic', 'lab test', 'packages', 'available tests', 'services'],
      response: 'We offer diagnostic services such as blood tests, health packages, and other lab investigations. You can check the Tests section for the full list.'
    },
    {
      name: 'REPORTS',
      keywords: ['report', 'reports', 'my report', 'results', 'download report', 'test result'],
      response: 'You can check your reports in the My Reports section. If you face any issue, please contact the diagnostic centre.'
    },
    {
      name: 'TIMINGS',
      keywords: ['timing', 'timings', 'hours', 'open', 'close', 'opening hours', 'working hours'],
      response: 'For lab timings and availability, please contact Vishnu Diagnostics directly or check the contact section if timings are displayed there.'
    },
    {
      name: 'CONTACT',
      keywords: ['contact', 'phone', 'call', 'support', 'help', 'customer care'],
      response: 'You can contact Vishnu Diagnostics for support regarding booking, reports, and test availability.'
    },
    {
      name: 'LOCATION',
      keywords: ['location', 'address', 'where', 'centre', 'branch', 'map'],
      response: 'You can visit the Vishnu Diagnostics centre page/contact section for address and location details.'
    },
    {
      name: 'PRICE',
      keywords: ['price', 'cost', 'fee', 'charges', 'amount', 'test price'],
      response: 'Test prices may vary depending on the selected diagnostic service. Please check the test details or contact the centre for exact pricing.'
    },
    {
      name: 'TEST_LIST',
      keywords: ['test list', 'available tests', 'all tests'],
      response: 'Here is a list of all the tests we offer. Please let me know if you need more information about any specific test.'
    }
  ],
  fallback: [
    'I can help with test booking, available tests, reports, timings, and support. Could you please rephrase your question?',
    'Sorry, I did not fully understand that. You can ask me about booking a test, available tests, reports, timings, or support.'
  ]
};