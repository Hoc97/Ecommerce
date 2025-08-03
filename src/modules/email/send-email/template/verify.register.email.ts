import * as fs from 'fs';
import * as path from 'path';

export const verifyRegisterEmailTemplate = (clientUrl: string, token: string, firstName: string) => {
  try {
    // Read the template file
    const template = fs.readFileSync(path.resolve('public/templates/verify-email.html'), 'utf8');

    // Create the verification link
    const verificationLink = `${clientUrl}verify-email?token=${token}`;

    // Replace placeholders with actual values
    const emailContent = template
      .replace('{{first_name}}', firstName)
      .replace(/{{verification_link}}/g, verificationLink)
      // You can add social media links if needed
      .replace(/{{instagram_link}}/g, 'https://instagram.com/theavotree')
      .replace(/{{facebook_link}}/g, 'https://facebook.com/theavotree');

    return emailContent;
  } catch (error) {
    // Log the error for debugging
    console.error('Error generating email template:', error);

    // Throw a more specific error
    throw new Error(`Failed to generate verification email template: ${error.message}`);
  }
};
