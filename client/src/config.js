export const BUSINESS = {
  name: 'JASMINE ALUMINIUM',
  phone: '08142186441',
  whatsapp: '2348142186441',
  email: 'jasminealuminium@gmail.com',
  location: 'Obiaruku, Delta State, Nigeria.',
  tagline: 'QUALITY ALUMINIUM PRODUCTS. BEAUTIFUL DESIGNS. LASTING VALUE.',
};

export const whatsappUrl = (productName) => {
  const message = productName
    ? `Hello JASMINE ALUMINIUM, I am interested in ${productName}. Please provide more information.`
    : 'Hello JASMINE ALUMINIUM, I visited your website and I am interested in your products and services. Please provide more information.';
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
};
