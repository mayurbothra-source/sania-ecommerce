/**
 * SKU -> image URLs. For products with Google Drive photos, we use lh3.googleusercontent.com URLs.
 * Original SAN-01..SAN-07 still use bundled local files. The Drive Images folder must be shared
 * as "Anyone with the link can view" for these URLs to work publicly.
 */
const d = (id: string) => `https://lh3.googleusercontent.com/d/${id}`;

export const productImages: Record<string, string[]> = {
  // Original bundled products
  'SAN-01': ['/products/san-01-front.webp', '/products/san-01-back.webp'],
  'SAN-02': ['/products/san-02-front.webp', '/products/san-02-back.webp'],
  'SAN-03': ['/products/san-03-front.webp', '/products/san-03-back.webp'],
  'SAN-04': ['/products/san-04-front.webp', '/products/san-04-back.webp'],
  'SAN-05': ['/products/san-05-front.webp', '/products/san-05-back.webp'],
  'SAN-06': ['/products/san-06-front.webp', '/products/san-06-back.webp'],
  'SAN-07': ['/products/san-07-front.webp', '/products/san-07-back.webp'],

  // Short Kurtis (SO series) - Google Drive
  'SO1': [d('1dehF6FD3NdQikOLyHxmhvZuPM9oJI8T7'), d('1gnKsC3y563Oq1mWgxwHsP_OuwNOnZC19')],
  'SO2': [d('1T-RJ1zu8tNyktGGkLckzyUSJRc9PrLJh'), d('1rtOFs1eWeeKeDVaZN3cnKTmMvuebk-pF')],
  'SO3': [d('15AhC5SAgJX99VKU_6bG8iJmZbW4nL25X'), d('12Aez3SJP2liLrz1Zk1d3KZ5sYOyQr-3Q')],
  'SO4': [d('1NlNgkWVSnuu-_rfc9Yf1LOn-nrx4UIbE'), d('1m-UrKH_lMGFI0pf2e-N-ATbRDIUh9j-1')],
  'SO5': [d('1-zAmCpPbqFmT9wUxRDyRxaLkC9PrsyRn'), d('1DahdQUEPzxD9hKVPtHl1dq5z2EtDTriy')],
  'SO6': [d('13XCXcCrlTEUPjNMP2djNPKWYloe9f9Ar'), d('1RmIhyjZvPeykfv49PqHJe_extALSLYjc')],
  'SO7': [d('1__Ip6Y_ynGCc936qB6A-bqhOQkh0-rZe'), d('11svZ4_LgdjLIrtgB4UO7Z-8VVg2mKDXU')],
  'SO8': [d('1MjIAY2dBj4i9Ta2TukiS1Io4APNSM2GW'), d('1_b6fSv2S8fxpXk7ERPipNozdzv_neoku')],
  'SO9': [d('1Fl4jsSRptxNPJ0itEdvHj0xYSR6cEF2U'), d('16XRJ1CY8nJD0q2gJoJECXyBk85PzNpME')],

  // Long Kurtis (LO series) - Google Drive
  'LO1': [d('1ONUS0nR7vv6YecqwnnfE1xrYA5JjsjTm'), d('1AHWF0EbRAm-nCLzdPtyXHYVWf9tpbOfL')],
  'LO2': [d('1oj79cpnN67i0t60dyHVN0lkgsmOUTKVG'), d('10FWMZZDxHK-tFsbo4Xq-6U0pDF4sjc4l')],
  'LO3': [d('1TQf1nA5OUb8v1EdL8h_fqWPEVyKYXyKp'), d('1LlRgqF6bHj4lQNjDeKrLQgpVFKZTqVvV')],
  'LO4': [d('1gleYB6f6TU-YBu91TsSDh8YtHlXafRBa'), d('1-mtJmNDUz3-My3nSCRrMpHT72CuLzvAr')],
  'LO7': [d('1CnMhF-52se1rGjWA65sv3LvpXIEjaSAc'), d('1L_96vgEqdKtZzTs94IrCxU2mGFq2QDY1')],
  'LO8': [d('1kLNGpcx-pdNbZmvE7c1K5b901dZi0-K1'), d('19a6-nYAJG-4JibxzI2idNtJhylgVE4QZ')],
  'LO9': [d('1hgxaKvYng1FILDs4tqY166RXKwGQCIGy'), d('1L3tLn5-iKobPCcRiU3GeDzDTazNhle7w')],

  // Long Kurtis (L series) - Google Drive
  'L5':  [d('1jpsnp4JU0W07KDayuHQDMSuXlwI9PXpx'), d('1pdwDYi9uJdzXkXsxatveWYFA5JCT0UjM')],
  'L6':  [d('1s1HoXO3E2RhVNeLLyQWfGJqTJwqWeyQs'), d('1uH1ko1u2RHw2vb5ckzDLA3a3n-aMBANO')],
  'L10': [d('1I4o5J5xXgsdR9KEdynFCu7j9_kaEgSqx'), d('1zsf6cMhYtRFH4jSMj2iUcNwobo7H9S_-')],
  'L11': [d('18RkieIKmx-YbqOzGl3dC8LF-quu8syPc'), d('15pz7uEQEV8hFJkiqD7C63x4IBrGoS3bD')],
  'L12': [d('1is3yVtXGqLseNfvYvk7zo8FeVZ-FBFDo'), d('1yRKxrBYBljZtae4suVf7VvaynlJLgV3f')],
  'L13': [d('1P3l3EV3XIDjQ59oNReb00dBbnfogM_3d'), d('1v8-gzUpgjFV7UxfHi0mdkWPkjdAMMppi')],
  'L14': [d('1ZsWX0iYbOSnhhhnlqT0wWDBtm6euZdwk'), d('1LnUa3MffpImM5PRt5nvKEje3KfSBTv-7')],
  'L15': [d('1JzDxY2XMSjw2Ctih1_mKDoZ71kVVCESY')],

  // Suits (SPO series) - Google Drive
  'SPO1': [d('1SEMS0YMTnvnnHyXUzfYu6rZr9hLP5npo'), d('1sxg4Zb7rro3BgPKAKgYr69OujL3nhjb7')],
  'SPO2': [d('1xR4sj6_V2xvXI3CdP8OcDOQESJIZyn9K'), d('1qpazYy4VxG1dLM9MEj-fUoUHHFZfOlBB')],
  'SPO3': [d('1YV2T8AjiGqaYpo_FxosUGoW2RhG7lMGD'), d('1BPWvr-x5O0JcvNn-8skqohszHZ2G8OuC')],
  'SPO4': [d('17ER_K7vJWEkJFx1Ed5qop5jB45pkjkVA'), d('1l1VShZ3o-wlb399JDqKj128WpjragY6a')],

  // New stock (S1O-S19) - no images in Drive yet
};
