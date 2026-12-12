import { Hono } from 'hono'

import webPush from './web_push';
import parsed_mail_api from './parsed_mail_api';
import mail_ai_processing_api from './mail_ai_processing_api';
import mails_crud from './mails_crud';
import new_address from './new_address';
import auto_reply from './auto_reply'
import webhook_settings from './webhook_settings';
import s3_attachment from './s3_attachment';
import address_auth from './address_auth';

export const api = new Hono<HonoCustomType>()

api.route('/api/web_push', webPush)

// auto reply
api.get('/api/auto_reply', auto_reply.getAutoReply)
api.post('/api/auto_reply', auto_reply.saveAutoReply)

// webhook
api.get('/api/webhook/settings', webhook_settings.getWebhookSettings)
api.post('/api/webhook/settings', webhook_settings.saveWebhookSettings)
api.post('/api/webhook/test', webhook_settings.testWebhookSettings)
api.post('/api/webhook/check_filter', webhook_settings.checkWebhookFilter)

// attachment (S3)
api.get('/api/attachment/list', s3_attachment.list)
api.post('/api/attachment/delete', s3_attachment.deleteKey)
api.post('/api/attachment/put_url', s3_attachment.getSignedPutUrl)
api.post('/api/attachment/get_url', s3_attachment.getSignedGetUrl)

// mail crud
api.get('/api/mails', mails_crud.listMails)
api.get('/api/mail/:mail_id', mails_crud.getMail)
api.delete('/api/mails/:id', mails_crud.deleteMail)
api.patch('/api/mails/:id/read', mails_crud.updateMailReadStatus)
api.post('/api/mails/:mail_id/summarize', mail_ai_processing_api.limitBody, mail_ai_processing_api.summarize)
api.post('/api/mails/:mail_id/translate', mail_ai_processing_api.limitBody, mail_ai_processing_api.translate)
api.get('/api/mails/custom-model', mail_ai_processing_api.checkProxyBase)
api.post('/api/mails/:mail_id/custom-model', mail_ai_processing_api.limitProxyBody, mail_ai_processing_api.proxyCustomModel)

// parsed mail (server-side parsed subject/text/html/attachments)
api.get('/api/parsed_mails', parsed_mail_api.listParsedMails)
api.get('/api/parsed_mail/:mail_id', parsed_mail_api.getParsedMail)

// address settings / lifecycle
api.get('/api/settings', mails_crud.getSettings)
api.post('/api/new_address', new_address.createNewAddress)
api.delete('/api/delete_address', mails_crud.deleteAddress)
api.delete('/api/clear_inbox', mails_crud.clearInbox)
api.delete('/api/clear_sent_items', mails_crud.clearSentItems)

// address auth
api.post('/api/address_change_password', address_auth.changePassword)
api.post('/api/address_login', address_auth.login)
