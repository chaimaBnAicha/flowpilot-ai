
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, User, FileText } from 'lucide-react'
import { getRequestById, type Request } from '../services/requestService'
import {
  getRequestHistory,
  type RequestHistory,
} from '../services/historyService'
import { MessageSquare, Send } from 'lucide-react'
import {
  getComments,
  addComment,
  type Comment,
} from '../services/commentService'
import {
  getAttachments,
  uploadAttachment,
  downloadAttachment,
  type Attachment,
} from '../services/attachmentService'
function RequestDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [request, setRequest] = useState<Request | null>(null)
  const [history, setHistory] = useState<RequestHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [comments, setComments] = useState<Comment[]>([])
const [commentContent, setCommentContent] = useState('')
const [authorName, setAuthorName] = useState('')
const [sendingComment, setSendingComment] = useState(false)
const [commentError, setCommentError] = useState('')
const [attachments, setAttachments] = useState<Attachment[]>([])
const [selectedFile, setSelectedFile] = useState<File | null>(null)
const [uploadedBy, setUploadedBy] = useState('')
const [uploading, setUploading] = useState(false)
const [attachmentError, setAttachmentError] = useState('')

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true)

        const requestId = Number(id)

        if (!id || !Number.isInteger(requestId) || requestId <= 0) {
          setError('Invalid request ID.')
          return
        }
      

const [requestData, historyData, commentsData, attachmentsData] =
  await Promise.all([
    getRequestById(Number(id)),
    getRequestHistory(Number(id)),
    getComments(Number(id)),
    getAttachments(Number(id)),
  ])

        setRequest(requestData)
        setHistory(historyData)
        setComments(commentsData)
        setAttachments(attachmentsData)
      } catch (err) {
        console.error('Error loading request details:', err)
        setError('Unable to load request details.')
      } finally {
        setLoading(false)
      }
    }

    fetchDetails()
  }, [id])
  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()

  if (!commentContent.trim() || !authorName.trim()) {
    setCommentError('Please complete all fields.')
    return
  }

  try {
    setSendingComment(true)
    setCommentError('')

    const newComment = await addComment(Number(id), {
      content: commentContent.trim(),
      authorName: authorName.trim(),
    })

    setComments((prev) => [...prev, newComment])
    setCommentContent('')
  } catch (err) {
    console.error('Error adding comment:', err)
    setCommentError('Unable to publish the comment.')
  } finally {
    setSendingComment(false)
  }
}
  const handleUploadAttachment = async () => {
  if (!selectedFile || !uploadedBy.trim() || !id) {
    setAttachmentError('Veuillez sélectionner un fichier et saisir votre nom.')
    return
  }

  try {
    setUploading(true)
    setAttachmentError('')

    const newAttachment = await uploadAttachment(
      Number(id),
      selectedFile,
      uploadedBy.trim()
    )

    setAttachments((previous) => [...previous, newAttachment])
    setSelectedFile(null)

    const fileInput = document.getElementById(
      'attachment-file'
    ) as HTMLInputElement | null

    if (fileInput) fileInput.value = ''
  } catch (error) {
    console.error('Erreur upload:', error)
    setAttachmentError('Impossible de téléverser le fichier.')
  } finally {
    setUploading(false)
  }
}
const handleDownloadAttachment = async (attachment: Attachment) => {
  try {
    const blob = await downloadAttachment(
      Number(id),
      attachment.id
    )

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = attachment.originalFileName

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Erreur téléchargement:', error)
    setAttachmentError('Impossible de télécharger le fichier.')
  }
}

  if (loading) {
    return <p className="text-gray-500">Loading request details...</p>
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <p className="text-red-500">{error || 'Request not found.'}</p>
        <button
          onClick={() => navigate('/requests')}
          className="text-indigo-600 hover:underline"
        >
          Back to requests
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/requests')}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to requests
      </button>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-400">Request #{request.id}</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">
            {request.title}
          </h1>
        </div>

        <span className="w-fit rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
          {request.status.replace('_', ' ')}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <FileText size={19} className="text-indigo-600" />
              <h2 className="font-semibold text-gray-800">Description</h2>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {request.description || 'No description provided.'}
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-2">
              <Clock size={19} className="text-indigo-600" />
              <h2 className="font-semibold text-gray-800">Activity Timeline</h2>
            </div>

<div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
  <div className="mb-6 flex items-center gap-2">
    <MessageSquare size={19} className="text-indigo-600" />
    <h2 className="font-semibold text-gray-800">
      Comments ({comments.length})
    </h2>
  </div>

  <div className="mb-6 space-y-4">
    {comments.length === 0 ? (
      <p className="text-sm text-gray-400">
        No comments yet. Be the first to comment.
      </p>
    ) : (
      comments.map((comment) => (
        <div key={comment.id} className="rounded-lg bg-gray-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-gray-800">
              {comment.authorName}
            </p>
            <p className="text-xs text-gray-400">
              {new Date(comment.createdAt).toLocaleString()}
            </p>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
            {comment.content}
          </p>
        </div>
      ))
    )}
  </div>
  

  <form onSubmit={handleAddComment} className="space-y-3 border-t border-gray-100 pt-5">
    <input
      value={authorName}
      onChange={(e) => setAuthorName(e.target.value)}
      placeholder="Your name"
      maxLength={100}
      required
      className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
    />

    <textarea
      value={commentContent}
      onChange={(e) => setCommentContent(e.target.value)}
      placeholder="Write a comment..."
      maxLength={5000}
      rows={3}
      required
      className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
    />

    {commentError && (
      <p className="text-sm text-red-500">{commentError}</p>
    )}

    <div className="flex justify-end">
      <button
        type="submit"
        disabled={sendingComment || !authorName.trim() || !commentContent.trim()}
        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        <Send size={16} />
        {sendingComment ? 'Publishing...' : 'Add Comment'}
      </button>
    </div>
  </form>
</div>


{/* Attachments Section */}
<div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
  <div className="flex items-center justify-between mb-5">
    <h2 className="text-lg font-semibold text-gray-900">
      Pièces jointes ({attachments.length})
    </h2>
  </div>

  <div className="space-y-3 mb-6">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sélectionner un fichier
      </label>
      <input
        id="attachment-file"
        type="file"
        onChange={(e) =>
          setSelectedFile(e.target.files?.[0] || null)
        }
        className="w-full text-sm border border-gray-300 rounded-lg p-2"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Nom de l'expéditeur
      </label>
      <input
        type="text"
        value={uploadedBy}
        onChange={(e) => setUploadedBy(e.target.value)}
        placeholder="Votre nom"
        className="w-full border border-gray-300 rounded-lg p-2 text-sm"
      />
    </div>

    {attachmentError && (
      <p className="text-sm text-red-600">{attachmentError}</p>
    )}

   <button
  type="button"
  onClick={handleUploadAttachment}
  disabled={!selectedFile || !uploadedBy.trim() || uploading}
  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50"
>
  {uploading ? 'Téléversement...' : 'Ajouter le fichier'}
</button>
  </div>

  <div className="border-t border-gray-100 pt-4">
    {attachments.length === 0 ? (
      <p className="text-sm text-gray-500 text-center py-4">
        Aucune pièce jointe pour le moment.
      </p>
    ) : (
      <div className="space-y-3">
        {attachments.map((attachment) => (
          <div
            key={attachment.id}
            className="flex items-center justify-between gap-4 p-3 bg-gray-50 rounded-lg"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {attachment.originalFileName}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {(attachment.fileSize / 1024).toFixed(1)} KB
                {' · '}
                {attachment.uploadedBy}
                {' · '}
                {new Date(attachment.uploadedAt).toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={() => handleDownloadAttachment(attachment)}
              className="shrink-0 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg"
            >
              Télécharger
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
</div>


            {history.length === 0 ? (
              <p className="text-sm text-gray-400">No activity recorded yet.</p>
            ) : (
              <div className="space-y-6">
                {history.map((event) => (
                  <div key={event.id} className="relative border-l-2 border-indigo-100 pl-5">
                    <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-indigo-500" />

                    <p className="font-medium text-gray-800">
                      {event.description || event.eventType}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {event.actorName} ·{' '}
                      {new Date(event.createdAt).toLocaleString()}
                    </p>

                    {(event.oldValue || event.newValue) && (
                      <p className="mt-2 text-sm text-gray-500">
                        {event.oldValue || '—'} → {event.newValue || '—'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-semibold text-gray-800">
              Request Information
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-400">Requester</p>
                <div className="mt-1 flex items-center gap-2 font-medium text-gray-700">
                  <User size={16} />
                  {request.requesterName}
                </div>
              </div>

              <div>
                <p className="text-gray-400">Email</p>
                <p className="mt-1 font-medium text-gray-700">
                  {request.requesterEmail}
                </p>
              </div>

              <div>
                <p className="text-gray-400">Priority</p>
                <p className="mt-1 font-medium text-gray-700">
                  {request.priority}
                </p>
              </div>

              <div>
                <p className="text-gray-400">Created At</p>
                <p className="mt-1 font-medium text-gray-700">
                  {new Date(request.createdAt).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-gray-400">Last Updated</p>
                <p className="mt-1 font-medium text-gray-700">
                  {new Date(request.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RequestDetails
