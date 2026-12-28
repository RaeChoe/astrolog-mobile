const SITE_URL = "https://astrol-log-woad.vercel.app";

export const SIRIUS_CREDIT = {
  text: "ESA/Hubble and Digitized Sky Survey 2. Acknowledgements: Davide De Martin (ESA/Hubble)",
  url: "https://esahubble.org/images/heic0516e/",
};

export function getCelestialImageSource(object, variant = "thumbnail") {
  let imagePath;

  if (variant === "thumbnail" && object.external_id) {
    imagePath = `/images/celestial/thumbs/${object.external_id}.webp`;
  } else {
    imagePath = object.image_url || "/images/home/hero.png";
  }

  return {
    uri: imagePath.startsWith("https://") ? imagePath : `${SITE_URL}${imagePath}`,
  };
}
