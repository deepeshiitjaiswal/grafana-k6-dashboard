import { NextApiRequest } from 'next';
import { NextApiResponseServerIO, initializeSocket } from '@/lib/socket';

export default function SocketHandler(req: NextApiRequest, res: NextApiResponseServerIO) {
  if (req.method === 'POST' || req.method === 'GET') {
    // Initialize Socket.IO if not already done
    try {
      initializeSocket(res);
      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Socket initialization error:', error);
      res.status(500).json({ error: 'Failed to initialize socket' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}