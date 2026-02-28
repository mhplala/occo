import { promises as fs } from 'fs';
import * as path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { FileNode, FileStatus } from '../../shared/types';

const execFileAsync = promisify(execFile);

export class FileService {
  async readDirectory(dirPath: string): Promise<FileNode[]> {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const gitStatuses = await this.getGitStatuses(dirPath);

    const nodes: FileNode[] = [];
    for (const entry of entries) {
      // Skip hidden files and common ignored directories
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue;
      }

      const fullPath = path.join(dirPath, entry.name);
      const node: FileNode = {
        name: entry.name,
        path: fullPath,
        isDirectory: entry.isDirectory(),
        gitStatus: gitStatuses.get(fullPath),
      };

      if (entry.isDirectory()) {
        node.children = [];
      }

      nodes.push(node);
    }

    // Sort: directories first, then alphabetically
    nodes.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });

    return nodes;
  }

  async readFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8');
  }

  async readFileBase64(filePath: string): Promise<string> {
    const buffer = await fs.readFile(filePath);
    return buffer.toString('base64');
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    await fs.writeFile(filePath, content, 'utf-8');
  }

  async deleteFile(filePath: string): Promise<void> {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      await fs.rm(filePath, { recursive: true });
    } else {
      await fs.unlink(filePath);
    }
  }

  async rename(oldPath: string, newPath: string): Promise<void> {
    await fs.rename(oldPath, newPath);
  }

  async createDirectory(dirPath: string): Promise<void> {
    await fs.mkdir(dirPath, { recursive: true });
  }

  private async getGitStatuses(dirPath: string): Promise<Map<string, FileStatus>> {
    const statuses = new Map<string, FileStatus>();

    try {
      const { stdout } = await execFileAsync('git', ['status', '--porcelain', '-uall'], {
        cwd: dirPath,
      });

      for (const line of stdout.split('\n')) {
        if (!line.trim()) continue;
        const statusCode = line.substring(0, 2);
        const filePath = path.resolve(dirPath, line.substring(3).trim());

        let status: FileStatus = 'clean';
        if (statusCode.includes('M')) status = 'modified';
        else if (statusCode.includes('A') || statusCode.includes('?')) status = 'untracked';
        else if (statusCode.includes('D')) status = 'deleted';
        else if (statusCode[0] !== ' ' && statusCode[0] !== '?') status = 'staged';

        statuses.set(filePath, status);
      }
    } catch {
      // Not a git repo or git not available — ignore
    }

    return statuses;
  }
}
