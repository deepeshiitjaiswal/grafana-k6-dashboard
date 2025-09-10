import { NextApiRequest } from 'next';
import { NextApiResponseServerIO, initializeSocket } from '@/lib/socket';

export default function SocketHandler(req: NextApiRequest, res: NextApiResponseServerIO) {
  if (req.method === 'POST') {
    // Initialize Socket.IO if not already done
    initializeSocket(res);
    
    res.status(200).json({ success: true });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}